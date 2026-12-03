"use client";

import { memo, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { FilePlus2, Trash2 } from "lucide-react";
import { renderPage } from "@/lib/pdf/pdfjs";
import { uid } from "@/lib/files";
import { cn } from "@/lib/cn";
import type { FormValue } from "@/lib/pdf/api";
import { IconButton } from "@/components/ui/Button";
import { useEditor, type EditorApi } from "./context";
import { extractRuns, extractWidgets, looksBold, sampleColors, selectRuns, type FormWidget, type TextRun } from "./analyze";
import { BASELINE, FIELD_SIZE, normalizeBox, type Box, type EditObject, type PageEntry, type TextObj } from "./model";
import { DRAWING_TOOLS, ObjectView } from "./ObjectView";
import { inkPath, shapePaths } from "./payload";

type Draft = { kind: "box"; a: { x: number; y: number }; b: { x: number; y: number } } | { kind: "ink"; points: number[] };

/** Turns one line of original text into an editable text object that covers the original. */
export function editRun(run: TextRun, page: PageEntry, canvas: HTMLCanvasElement | null): TextObj {
  const colors = canvas ? sampleColors(canvas, run, page.width) : { fg: "#000000", bg: "#ffffff" };
  const bold = run.bold || (canvas != null && looksBold(canvas, run, page.width, colors.bg));
  const pad = run.size * 0.08;
  return {
    id: uid(),
    kind: "text",
    page: page.key,
    x: run.x,
    y: run.baseline - BASELINE[run.font] * run.size,
    text: run.text,
    font: run.font,
    bold,
    italic: run.italic,
    underline: false,
    size: run.size,
    color: colors.fg,
    cover: { x: run.x - pad, y: run.y - pad, w: run.w + pad * 2, h: run.h + pad * 2, color: colors.bg },
    runId: run.id,
  };
}

function nextName(ed: EditorApi, base: string): string {
  const names = new Set(ed.state.objects.flatMap((o) => (o.kind === "field" ? [o.name] : [])));
  let i = 1;
  while (names.has(`${base}${i}`)) i++;
  return `${base}${i}`;
}

function PageViewInner({ entry, index, total }: { entry: PageEntry; index: number; total: number }) {
  const ed = useEditor();
  const z = ed.zoom;
  const root = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [widgets, setWidgets] = useState<FormWidget[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const { doc, registerCanvas, setRuns, registerFormValue, registerPageElement } = ed;
  const src = entry.src;
  const runsLoaded = src != null && ed.runs[src] != null;

  useEffect(() => {
    registerPageElement(entry.key, root.current);
    return () => registerPageElement(entry.key, null);
  }, [entry.key, registerPageElement]);

  // Only pages near the viewport keep a rendered canvas.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "1200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || src == null) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const page = await doc.getPage(src + 1);
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const canvas = await renderPage(page, { scale: z * dpr });
        if (cancelled || !holder.current) return;
        canvas.className = "block h-full w-full";
        holder.current.replaceChildren(canvas);
        registerCanvas(entry.key, canvas);
        if (!runsLoaded) setRuns(src, await extractRuns(page, src));
      } catch {
        // A page that fails to render stays blank; the rest of the editor keeps working.
      }
    }, 80);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [near, src, z, doc, entry.key, registerCanvas, setRuns, runsLoaded]);

  useEffect(() => {
    if (near || !holder.current) return;
    holder.current.replaceChildren();
    registerCanvas(entry.key, null);
  }, [near, entry.key, registerCanvas]);

  useEffect(() => {
    if (!near || src == null) return;
    let cancelled = false;
    doc
      .getPage(src + 1)
      .then(extractWidgets)
      .then((ws) => {
        if (cancelled) return;
        ws.forEach((w) => registerFormValue(w.name, w.value));
        setWidgets(ws);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [near, src, doc, registerFormValue]);

  const runs = src != null ? (ed.runs[src] ?? []) : [];
  const objects = ed.state.objects.filter((o) => o.page === entry.key);

  function toPt(e: { clientX: number; clientY: number }) {
    const r = overlay.current!.getBoundingClientRect();
    return { x: Math.max(0, Math.min(entry.width, (e.clientX - r.left) / z)), y: Math.max(0, Math.min(entry.height, (e.clientY - r.top) / z)) };
  }

  function onPointerDown(e: ReactPointerEvent) {
    if (e.button !== 0) return;
    if (ed.editingId) {
      ed.setEditing(null);
      if (ed.tool !== "text") return;
    }
    const p = toPt(e);
    if (ed.tool === "select") {
      ed.select(null);
      return;
    }
    if (ed.tool === "text") {
      const t = ed.defaults.text;
      const obj: TextObj = { id: uid(), kind: "text", page: entry.key, x: p.x, y: p.y - t.size * 0.6, text: "", ...t };
      ed.add(obj, { edit: true });
      e.preventDefault();
      return;
    }
    e.preventDefault();
    overlay.current!.setPointerCapture(e.pointerId);
    setDraft(ed.tool === "ink" ? { kind: "ink", points: [p.x, p.y] } : { kind: "box", a: p, b: p });
  }

  function onPointerMove(e: ReactPointerEvent) {
    if (!draft) return;
    const p = toPt(e);
    if (draft.kind === "ink") setDraft({ kind: "ink", points: [...draft.points, p.x, p.y] });
    else setDraft({ ...draft, b: p });
  }

  function onPointerUp() {
    if (!draft) return;
    setDraft(null);
    const d = ed.defaults;
    const base = { id: uid(), page: entry.key };
    if (draft.kind === "ink") {
      // Not selected, so the pen options stay on screen for the next stroke.
      ed.add({ ...base, kind: "ink", points: draft.points, ...d.ink }, { select: false });
      return;
    }
    const { a, b } = draft;
    const box = normalizeBox(a, b);
    const clicked = box.w < 3 && box.h < 3;
    const at = (w: number, h: number): Box => ({ x: Math.min(a.x, entry.width - w), y: Math.min(a.y, entry.height - h), w, h });
    let obj: EditObject | null = null;
    switch (ed.tool) {
      case "whiteout":
        if (!clicked) obj = { ...base, kind: "whiteout", ...box, color: d.whiteout };
        break;
      case "link":
        obj = { ...base, kind: "link", ...(clicked ? at(120, 18) : box), linkType: d.link, value: "" };
        break;
      case "field": {
        const size = FIELD_SIZE[d.field];
        const square = d.field === "checkbox" || d.field === "radio";
        const b2 = clicked ? at(size.w, size.h) : square ? { ...box, w: Math.max(box.w, box.h), h: Math.max(box.w, box.h) } : box;
        const radio = d.field === "radio";
        const group = radio ? (ed.state.objects.findLast((o) => o.kind === "field" && o.field === "radio") as Extract<EditObject, { kind: "field" }> | undefined) : undefined;
        const name = radio ? (group?.name ?? "Group1") : nextName(ed, { text: "Text", multiline: "Notes", checkbox: "Check", dropdown: "Choice", radio: "Group" }[d.field]);
        const choices = ed.state.objects.filter((o) => o.kind === "field" && o.field === "radio" && o.name === name).length;
        obj = { ...base, kind: "field", ...b2, field: d.field, name, options: d.field === "dropdown" ? ["Option 1", "Option 2", "Option 3"] : [], value: radio ? `Choice${choices + 1}` : "", checked: false };
        break;
      }
      case "shape": {
        const s = d.shape;
        const line = s.shape === "line" || s.shape === "arrow";
        if (clicked) obj = { ...base, kind: "shape", ...s, x: a.x, y: a.y, w: line ? 100 : 100, h: line ? 0 : 60 };
        else obj = { ...base, kind: "shape", ...s, ...(line ? { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y } : box) };
        break;
      }
      case "mark": {
        let rects = selectRuns(runs, a, b);
        if (clicked) {
          const run = runs.find((r) => !ed.hiddenRuns.has(r.id) && a.x >= r.x && a.x <= r.x + r.w && a.y >= r.y && a.y <= r.y + r.h);
          rects = run ? [{ x: run.x, y: run.y, w: run.w, h: run.h }] : [];
        }
        if (!rects.length && !clicked && box.w > 3 && box.h > 3) rects = [box];
        if (rects.length) obj = { ...base, kind: "mark", rects, ...d.mark };
        break;
      }
    }
    // Highlights stay unselected so the Annotate options (and Pen/Marker) stay on screen.
    if (obj) ed.add(obj, { select: obj.kind !== "mark" });
  }

  const drawing = DRAWING_TOOLS.has(ed.tool);
  // Original text can be clicked to retype it with the Select tool as well as the Text tool.
  const editable = ed.tool === "text" || ed.tool === "select";
  const showRuns = editable || ed.hits.size > 0;

  return (
    <div ref={root} data-page-key={entry.key} className="flex flex-col items-center gap-1.5">
      <div className="flex w-full items-center justify-between gap-2 text-xs text-fg-muted" style={{ width: entry.width * z, maxWidth: "100%" }}>
        <span className="font-medium tabular-nums">
          Page {index + 1}
          {src == null && " · blank"}
        </span>
        <span className="flex items-center gap-0.5">
          <IconButton size="dense" label={`Insert a blank page after page ${index + 1}`} onClick={() => ed.insertPage(index)}>
            <FilePlus2 className="size-3.5" />
          </IconButton>
          <IconButton size="dense" label={`Delete page ${index + 1}`} onClick={() => ed.deletePage(index)} disabled={total <= 1}>
            <Trash2 className="size-3.5" />
          </IconButton>
        </span>
      </div>
      <div className="relative shrink-0 bg-white shadow-card ring-1 ring-black/10" style={{ width: entry.width * z, height: entry.height * z }}>
        <div ref={holder} className="absolute inset-0" />
        <div
          ref={overlay}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDraft(null)}
          className={cn("absolute inset-0 overflow-hidden select-none", drawing && "touch-none", ed.tool === "text" ? "cursor-text" : drawing ? "cursor-crosshair" : "cursor-default")}
        >
          {showRuns &&
            runs.map((r) => {
              if (ed.hiddenRuns.has(r.id)) return null;
              const hit = ed.hits.has(r.id);
              if (!editable && !hit) return null;
              return (
                <div
                  key={r.id}
                  title={editable ? "Click to edit this text" : undefined}
                  onPointerDown={(e) => {
                    if (!editable || e.button !== 0) return;
                    e.stopPropagation();
                    e.preventDefault();
                    if (ed.editingId) ed.setEditing(null);
                    ed.add(editRun(r, entry, ed.canvasFor(entry.key)), { edit: true });
                  }}
                  className={cn(
                    "absolute rounded-[1px]",
                    editable ? "cursor-text outline-1 outline-sky-500/0 hover:bg-sky-400/15 hover:outline-sky-500" : "pointer-events-none",
                    hit && "bg-amber-300/40 outline-1 outline-amber-500",
                  )}
                  style={{ left: r.x * z, top: r.y * z, width: r.w * z, height: r.h * z }}
                />
              );
            })}

          {/* Form fields sit above the text so they stay clickable where they overlap a label. */}
          {widgets.map((w) => (
            <WidgetInput key={w.id} w={w} />
          ))}

          {objects.map((o) => (
            <ObjectView key={o.id} o={o} pageWidth={entry.width} pageHeight={entry.height} />
          ))}

          {draft && <DraftView draft={draft} pageWidth={entry.width} pageHeight={entry.height} />}
        </div>
      </div>
    </div>
  );
}

export const PageView = memo(PageViewInner);

function DraftView({ draft, pageWidth, pageHeight }: { draft: Draft; pageWidth: number; pageHeight: number }) {
  const ed = useEditor();
  const z = ed.zoom;
  const d = ed.defaults;
  let content: React.ReactNode;
  if (draft.kind === "ink") {
    content = <path d={inkPath(draft.points)} fill="none" stroke={d.ink.color} strokeWidth={d.ink.width} strokeLinecap="round" strokeLinejoin="round" opacity={d.ink.highlighter ? 0.45 : 1} />;
  } else if (ed.tool === "shape" && (d.shape.shape === "line" || d.shape.shape === "arrow")) {
    const { line, head } = shapePaths({ ...d.shape, x: draft.a.x, y: draft.a.y, w: draft.b.x - draft.a.x, h: draft.b.y - draft.a.y });
    content = (
      <>
        <path d={line} fill="none" stroke={d.shape.stroke} strokeWidth={d.shape.width} strokeLinecap="round" />
        {head && <path d={head} fill={d.shape.stroke} />}
      </>
    );
  } else {
    const b = normalizeBox(draft.a, draft.b);
    if (ed.tool === "shape") {
      content = <path d={shapePaths({ ...d.shape, ...b }).line} fill={d.shape.fill ?? "none"} stroke={d.shape.stroke} strokeWidth={d.shape.width} />;
    } else {
      const color = ed.tool === "whiteout" ? d.whiteout : ed.tool === "mark" ? d.mark.color : "#0284c7";
      content = <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={color} fillOpacity={ed.tool === "whiteout" ? 1 : 0.2} stroke="#0284c7" strokeWidth={1 / z} strokeDasharray={`${4 / z} ${3 / z}`} />;
    }
  }
  return (
    <svg className="pointer-events-none absolute inset-0" width={pageWidth * z} height={pageHeight * z} viewBox={`0 0 ${pageWidth} ${pageHeight}`} aria-hidden>
      {content}
    </svg>
  );
}

/** One of the uploaded PDF's own form fields, typed into in place. */
function WidgetInput({ w }: { w: FormWidget }) {
  const ed = useEditor();
  const z = ed.zoom;
  const value: FormValue = ed.formValues[w.name] ?? w.value;
  const live = ed.tool === "select" || ed.tool === "text";
  const style: React.CSSProperties = { left: w.x * z, top: w.y * z, width: w.w * z, height: w.h * z };
  const fontSize = (w.fontSize || Math.min(12, Math.max(6, w.h * (w.multiline ? 0.3 : 0.62)))) * z;
  const cls = cn(
    "absolute m-0 border border-sky-400/70 bg-sky-300/25 text-black outline-none focus:border-sky-600 focus:bg-sky-200/40 disabled:cursor-not-allowed",
    live ? "pointer-events-auto" : "pointer-events-none",
  );
  const stop = (e: React.PointerEvent) => e.stopPropagation();
  const label = w.name.split(".").pop();

  if (w.type === "checkbox" || w.type === "radio") {
    const checked = w.type === "checkbox" ? value === true : value === w.onValue;
    return (
      <input
        type={w.type}
        aria-label={label}
        checked={checked}
        disabled={w.readOnly}
        onPointerDown={stop}
        onChange={(e) => ed.setFormValue(w.name, w.type === "checkbox" ? e.target.checked : e.target.checked ? w.onValue : "")}
        className={cn(cls, "cursor-pointer accent-sky-700")}
        style={style}
      />
    );
  }
  if (w.type === "choice") {
    const selected = Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
    return (
      <select
        aria-label={label}
        multiple={w.multiSelect}
        value={w.multiSelect ? selected : (selected[0] ?? "")}
        disabled={w.readOnly}
        onPointerDown={stop}
        onChange={(e) => ed.setFormValue(w.name, Array.from(e.target.selectedOptions, (o) => o.value).filter(Boolean))}
        className={cn(cls, "cursor-pointer px-0.5")}
        style={{ ...style, fontSize }}
      >
        {!w.multiSelect && <option value="" />}
        {w.options.map((o) => (
          <option key={o.value} value={o.label}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }
  const text = typeof value === "string" ? value : "";
  const common = {
    "aria-label": label,
    value: text,
    disabled: w.readOnly,
    maxLength: w.maxLength || undefined,
    onPointerDown: stop,
    className: cn(cls, "px-0.5"),
    style: { ...style, fontSize, textAlign: w.align, fontFamily: "Arial, Helvetica, sans-serif" },
  };
  return w.multiline ? (
    <textarea {...common} onChange={(e) => ed.setFormValue(w.name, e.target.value)} className={cn(common.className, "resize-none leading-tight")} />
  ) : (
    <input type="text" {...common} onChange={(e) => ed.setFormValue(w.name, e.target.value)} />
  );
}
