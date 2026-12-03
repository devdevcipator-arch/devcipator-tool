"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { uid } from "@/lib/files";
import { useEditor } from "./context";
import { CSS_FONT, LINE_HEIGHT, boundsOf, translated, type Box, type EditObject, type ShapeObj, type TextObj } from "./model";
import { inkPath, markLine, shapePaths } from "./payload";

/** Tools that draw on the page: existing objects let pointer events through so drawing over them works. */
export const DRAWING_TOOLS = new Set(["link", "field", "whiteout", "shape", "mark", "ink"]);

type Corner = "nw" | "ne" | "sw" | "se";

/** Starts a pointer drag on `el`; `onMove` gets the offset in points since the drag began. */
function dragWith(e: ReactPointerEvent, zoom: number, onMove: (dx: number, dy: number) => void, onEnd?: (moved: boolean) => void) {
  const el = e.currentTarget as HTMLElement;
  el.setPointerCapture(e.pointerId);
  const sx = e.clientX;
  const sy = e.clientY;
  let moved = false;
  const move = (ev: PointerEvent) => {
    const dx = (ev.clientX - sx) / zoom;
    const dy = (ev.clientY - sy) / zoom;
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return;
    moved = true;
    onMove(dx, dy);
  };
  const up = () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    onEnd?.(moved);
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
}

function resizeBox(b: Box, corner: Corner, dx: number, dy: number, ratio: number | null): Box {
  let { x, y, w, h } = b;
  if (corner.includes("w")) {
    x += dx;
    w -= dx;
  } else w += dx;
  if (corner.includes("n")) {
    y += dy;
    h -= dy;
  } else h += dy;
  w = Math.max(4, w);
  h = Math.max(4, h);
  if (ratio) {
    // Keep the aspect ratio, following whichever side moved more.
    if (Math.abs(dx) > Math.abs(dy)) h = w / ratio;
    else w = h * ratio;
    if (corner.includes("w")) x = b.x + b.w - w;
    if (corner.includes("n")) y = b.y + b.h - h;
  }
  if (corner.includes("w")) x = Math.min(x, b.x + b.w - 4);
  if (corner.includes("n")) y = Math.min(y, b.y + b.h - 4);
  return { x, y, w, h };
}

/** Trims a resized box to the page, keeping an image's proportions. */
function withinPage(r: Box, corner: Corner, ratio: number | null, pw: number, ph: number): Box {
  let { x, y, w, h } = r;
  if (x < 0) [w, x] = [w + x, 0];
  if (y < 0) [h, y] = [h + y, 0];
  w = Math.max(4, Math.min(w, pw - x));
  h = Math.max(4, Math.min(h, ph - y));
  if (ratio) {
    if (w / h > ratio) w = h * ratio;
    else h = w / ratio;
    if (corner.includes("w")) x = r.x + r.w - w;
    if (corner.includes("n")) y = r.y + r.h - h;
  }
  return { x: Math.max(0, x), y: Math.max(0, y), w, h };
}

const HANDLE = "absolute size-3 rounded-full border-2 border-primary bg-white shadow pointer-coarse:size-5";

export function ObjectView({ o, pageWidth, pageHeight }: { o: EditObject; pageWidth: number; pageHeight: number }) {
  const ed = useEditor();
  const z = ed.zoom;
  const selected = ed.selectedId === o.id;
  const passive = DRAWING_TOOLS.has(ed.tool);

  /** Select, then move the object with the pointer. */
  function onPointerDown(e: ReactPointerEvent) {
    if (passive || e.button !== 0) return;
    e.stopPropagation();
    if (ed.editingId === o.id) return;
    if (ed.editingId) ed.setEditing(null);
    ed.select(o.id);
    const start = o;
    const group = `drag:${uid()}`;
    dragWith(
      e,
      z,
      (dx, dy) => ed.update(o.id, () => translated(start, dx, dy), group),
      (moved) => {
        if (!moved && o.kind === "text" && (ed.tool === "text" || selected)) ed.setEditing(o.id);
      },
    );
  }

  function onHandle(e: ReactPointerEvent, corner: Corner) {
    e.stopPropagation();
    if (o.kind !== "image" && o.kind !== "whiteout" && o.kind !== "link" && o.kind !== "field" && o.kind !== "shape") return;
    const start = o;
    const b = { x: start.x, y: start.y, w: start.w, h: start.h };
    const ratio = o.kind === "image" ? o.w / o.h : null;
    const group = `drag:${uid()}`;
    dragWith(e, z, (dx, dy) => ed.update(o.id, () => ({ ...start, ...withinPage(resizeBox(b, corner, dx, dy, ratio), corner, ratio, pageWidth, pageHeight) }) as EditObject, group));
  }

  function onEndpoint(e: ReactPointerEvent, end: 0 | 1) {
    e.stopPropagation();
    if (o.kind !== "shape") return;
    const start = o;
    const group = `drag:${uid()}`;
    dragWith(e, z, (dx, dy) =>
      ed.update(o.id, () => (end === 0 ? { ...start, x: start.x + dx, y: start.y + dy, w: start.w - dx, h: start.h - dy } : { ...start, w: start.w + dx, h: start.h + dy }), group),
    );
  }

  const interactive = passive ? "pointer-events-none" : "cursor-move";
  const px = (b: Box) => ({ left: b.x * z, top: b.y * z, width: b.w * z, height: b.h * z });

  if (o.kind === "text") return <TextView o={o} selected={selected} onPointerDown={onPointerDown} interactive={interactive} />;

  const box = boundsOf(o)!;
  const outline = selected && (
    <div className="pointer-events-none absolute outline-2 outline-offset-2 outline-primary outline-dashed" style={px(box)} aria-hidden />
  );
  const handles =
    selected && !passive && (o.kind === "image" || o.kind === "whiteout" || o.kind === "link" || o.kind === "field" || (o.kind === "shape" && (o.shape === "rect" || o.shape === "ellipse")))
      ? (["nw", "ne", "sw", "se"] as Corner[]).map((c) => (
          <span
            key={c}
            onPointerDown={(e) => onHandle(e, c)}
            className={cn(HANDLE, "-translate-1/2 touch-none", c === "nw" || c === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize")}
            style={{ left: (box.x + (c.includes("e") ? box.w : 0)) * z, top: (box.y + (c.includes("s") ? box.h : 0)) * z }}
          />
        ))
      : null;
  const endpoints =
    selected && !passive && o.kind === "shape" && (o.shape === "line" || o.shape === "arrow")
      ? ([0, 1] as const).map((i) => (
          <span key={i} onPointerDown={(e) => onEndpoint(e, i)} className={cn(HANDLE, "-translate-1/2 cursor-crosshair touch-none")} style={{ left: (o.x + (i ? o.w : 0)) * z, top: (o.y + (i ? o.h : 0)) * z }} />
        ))
      : null;

  let body: React.ReactNode = null;
  switch (o.kind) {
    case "image":
      // eslint-disable-next-line @next/next/no-img-element
      body = <img src={o.url} alt="" draggable={false} onPointerDown={onPointerDown} className={cn("absolute touch-none select-none", interactive)} style={px(o)} />;
      break;
    case "whiteout":
      body = <div onPointerDown={onPointerDown} className={cn("absolute touch-none", interactive)} style={{ ...px(o), background: o.color }} />;
      break;
    case "link":
      body = (
        <div onPointerDown={onPointerDown} className={cn("absolute touch-none overflow-hidden rounded-sm border border-dashed border-blue-600 bg-blue-500/10", interactive)} style={px(o)}>
          <span className="absolute left-0.5 top-0 max-w-full truncate text-[10px] leading-tight text-blue-700">{o.value || "Set the link"}</span>
        </div>
      );
      break;
    case "field":
      body = <FieldView o={o} style={px(o)} onPointerDown={onPointerDown} interactive={interactive} />;
      break;
    case "mark":
      body = o.rects.map((r, i) =>
        o.mark === "highlight" ? (
          <div key={i} onPointerDown={onPointerDown} className={cn("absolute touch-none mix-blend-multiply", interactive)} style={{ ...px(r), background: o.color, opacity: 0.45 }} />
        ) : (
          <div key={i} onPointerDown={onPointerDown} className={cn("absolute touch-none", interactive)} style={{ ...px(r) }}>
            <div className="absolute inset-x-0" style={{ top: (markLine(o.mark, r).y - r.y) * z, height: Math.max(1, markLine(o.mark, r).width * z), background: o.color, transform: "translateY(-50%)" }} />
          </div>
        ),
      );
      break;
    case "shape":
    case "ink":
      body = (
        <svg className="pointer-events-none absolute inset-0 overflow-visible" width={pageWidth * z} height={pageHeight * z} viewBox={`0 0 ${pageWidth} ${pageHeight}`} aria-hidden>
          {o.kind === "shape" ? <ShapeSvg o={o} /> : <path d={inkPath(o.points)} fill="none" stroke={o.color} strokeWidth={o.width} strokeLinecap="round" strokeLinejoin="round" opacity={o.highlighter ? 0.45 : 1} style={o.highlighter ? { mixBlendMode: "multiply" } : undefined} />}
          {/* A wider invisible copy is the click target. */}
          <path
            d={o.kind === "shape" ? shapePaths(o).line : inkPath(o.points)}
            fill={o.kind === "shape" && (o.shape === "rect" || o.shape === "ellipse") ? "transparent" : "none"}
            stroke="transparent"
            strokeWidth={Math.max(o.width + 6 / z, 10 / z)}
            onPointerDown={onPointerDown}
            className={cn("touch-none", passive ? "pointer-events-none" : "pointer-events-auto cursor-move")}
          />
        </svg>
      );
      break;
  }

  return (
    <>
      {body}
      {outline}
      {handles}
      {endpoints}
    </>
  );
}

function ShapeSvg({ o }: { o: ShapeObj }) {
  const { line, head } = shapePaths(o);
  const closed = o.shape === "rect" || o.shape === "ellipse";
  return (
    <>
      <path d={line} fill={closed && o.fill ? o.fill : "none"} stroke={o.width > 0 ? o.stroke : "none"} strokeWidth={o.width} strokeLinecap="round" strokeLinejoin="round" />
      {head && <path d={head} fill={o.stroke} stroke={o.stroke} strokeWidth={Math.min(o.width, 1)} strokeLinejoin="round" />}
    </>
  );
}

function FieldView({ o, style, onPointerDown, interactive }: { o: Extract<EditObject, { kind: "field" }>; style: React.CSSProperties; onPointerDown: (e: ReactPointerEvent) => void; interactive: string }) {
  const round = o.field === "radio";
  return (
    <div
      onPointerDown={onPointerDown}
      className={cn("absolute flex touch-none items-center overflow-hidden border border-sky-500 bg-sky-400/20 text-sky-900", round && "rounded-full", interactive)}
      style={style}
      title={`${o.name}`}
    >
      {(o.field === "checkbox" || o.field === "radio") && o.checked && <span className={cn("m-auto size-1/2 bg-sky-900", round ? "rounded-full" : "rounded-[1px]")} />}
      {(o.field === "text" || o.field === "multiline" || o.field === "dropdown") && (
        <span className={cn("min-w-0 flex-1 truncate px-1 text-[10px]", o.field === "multiline" && "self-start pt-0.5")}>{o.value || o.name}</span>
      )}
      {o.field === "dropdown" && <ChevronDown className="mr-0.5 size-3 shrink-0" aria-hidden />}
    </div>
  );
}

function TextView({ o, selected, onPointerDown, interactive }: { o: TextObj; selected: boolean; onPointerDown: (e: ReactPointerEvent) => void; interactive: string }) {
  const ed = useEditor();
  const z = ed.zoom;
  const editing = ed.editingId === o.id;
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const t = area.current;
    if (!editing || !t) return;
    t.focus({ preventScroll: true });
    t.setSelectionRange(t.value.length, t.value.length);
  }, [editing]);

  const font: React.CSSProperties = {
    fontFamily: CSS_FONT[o.font],
    fontSize: o.size * z,
    fontWeight: o.bold ? 700 : 400,
    fontStyle: o.italic ? "italic" : "normal",
    textDecoration: o.underline ? "underline" : "none",
    lineHeight: LINE_HEIGHT,
    color: o.color,
    whiteSpace: "pre",
    letterSpacing: 0,
  };
  // A trailing newline needs a character after it to take up a line.
  const shown = o.text + (o.text === "" || o.text.endsWith("\n") ? "​" : "");

  return (
    <>
      {o.cover && <div className="pointer-events-none absolute" style={{ left: o.cover.x * z, top: o.cover.y * z, width: o.cover.w * z, height: o.cover.h * z, background: o.cover.color }} />}
      <div
        onPointerDown={onPointerDown}
        className={cn(
          "absolute touch-none",
          editing ? "cursor-text outline-2 outline-offset-2 outline-primary" : interactive,
          !editing && selected && "outline-2 outline-offset-2 outline-dashed outline-primary",
          !editing && !selected && !o.text && "outline-1 outline-dashed outline-fg-subtle",
          !DRAWING_TOOLS.has(ed.tool) && !editing && !selected && "hover:outline-1 hover:outline-offset-2 hover:outline-primary/60",
        )}
        style={{ left: o.x * z, top: o.y * z, minWidth: Math.max(4, o.size * z * 0.6) }}
      >
        <div style={{ ...font, visibility: editing ? "hidden" : "visible" }} aria-hidden={editing}>
          {shown}
        </div>
        {editing && (
          <textarea
            ref={area}
            value={o.text}
            spellCheck={false}
            aria-label="Text"
            onChange={(e) => {
              const text = e.target.value;
              ed.update(o.id, (x) => ({ ...x, text }) as EditObject, `type:${o.id}`);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            onBlur={() => {
              ed.setEditing(null, o.id);
            }}
            className="absolute inset-0 m-0 resize-none overflow-hidden border-0 bg-transparent p-0 outline-none"
            style={{ ...font, width: "calc(100% + 2ch)", caretColor: o.color === "#ffffff" ? "#000" : o.color }}
          />
        )}
      </div>
    </>
  );
}
