"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Ban,
  Bold,
  Circle,
  Eraser,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  Maximize2,
  Minus,
  MousePointer2,
  MoveUpRight,
  PenLine,
  Redo2,
  Search,
  Shapes,
  Signature,
  Square,
  Strikethrough,
  TextCursorInput,
  Trash2,
  Type,
  Underline,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { EditFieldType, EditFont } from "@/lib/pdf/api";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/Button";
import { INPUT_CLASS } from "@/components/ui/controls";
import { useEditor } from "./context";
import {
  FIELD_LABEL,
  FONT_LABEL,
  MARK_COLORS,
  SWATCHES,
  describe,
  unsupportedChars,
  type EditObject,
  type LinkType,
  type MarkKind,
  type ShapeKind,
  type TextStyle,
  type Tool,
} from "./model";

/** Keeps focus where it is (e.g. in the text being typed) when a toolbar button is pressed. */
const keepFocus = (e: React.PointerEvent) => e.preventDefault();

function ToolButton({ active, label, icon, onClick, hideLabel }: { active?: boolean; label: string; icon: ReactNode; onClick: () => void; hideLabel?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title={label}
      onClick={onClick}
      className={cn(
        "flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium cursor-pointer pointer-coarse:h-11",
        active ? "bg-primary-soft text-primary-strong ring-1 ring-primary/40" : "text-fg-muted hover:bg-surface-2 hover:text-fg",
      )}
    >
      {icon}
      {/* Labels only where the whole toolbar fits, so undo, redo and zoom never scroll out of view. */}
      <span className={cn(hideLabel ? "sr-only" : "max-xl:sr-only")}>{label}</span>
    </button>
  );
}

function Toggle({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <IconButton label={label} active={on} aria-pressed={on} onPointerDown={keepFocus} onClick={onClick}>
      {children}
    </IconButton>
  );
}

function Choice<T extends string>({ value, options, onChange }: { value: T; options: Array<{ value: T; label: string; icon: ReactNode }>; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-lg border border-border bg-surface-2 p-0.5" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          title={o.label}
          onPointerDown={keepFocus}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium cursor-pointer pointer-coarse:h-10",
            value === o.value ? "bg-surface text-fg shadow-card ring-1 ring-border" : "text-fg-muted hover:text-fg",
          )}
        >
          {o.icon}
          <span className="max-sm:sr-only">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function ColorPick({ value, onChange, label, allowNone }: { value: string | null; onChange: (v: string | null) => void; label: string; allowNone?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        title={label}
        aria-label={`${label}: ${value ?? "none"}`}
        aria-expanded={open}
        onPointerDown={keepFocus}
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-1.5 text-xs text-fg-muted hover:border-border-strong cursor-pointer pointer-coarse:h-10"
      >
        <span className="relative size-5 overflow-hidden rounded border border-black/15" style={{ background: value ?? "transparent" }}>
          {!value && <span className="absolute left-1/2 top-[-2px] h-6 w-px rotate-45 bg-danger" />}
        </span>
        <span className="max-sm:sr-only">{label}</span>
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 mt-1 flex w-max flex-col gap-2 rounded-xl border border-border bg-surface p-2 shadow-pop">
          <div className="grid grid-cols-5 gap-1.5">
            {SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                onPointerDown={keepFocus}
                onClick={() => {
                  onChange(c);
                  setOpen(false);
                }}
                className={cn("size-6 rounded-md border border-black/15 cursor-pointer", value === c && "ring-2 ring-primary ring-offset-1 ring-offset-surface")}
                style={{ background: c }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input type="color" aria-label={`Custom ${label.toLowerCase()}`} value={value ?? "#000000"} onChange={(e) => onChange(e.target.value)} className="h-7 w-12 cursor-pointer rounded border border-border bg-surface p-0.5" />
            {allowNone && (
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setOpen(false);
                }}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-fg-muted hover:bg-surface-2 hover:text-fg cursor-pointer"
              >
                <Ban className="size-3.5" aria-hidden /> None
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const SMALL_INPUT = cn(INPUT_CLASS, "h-8 w-auto pointer-coarse:h-10");
const SIZES = [6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72];

function TextControls({ style, onChange }: { style: TextStyle; onChange: (p: Partial<TextStyle>) => void }) {
  const sizes = SIZES.includes(style.size) ? SIZES : [...SIZES, style.size].sort((a, b) => a - b);
  return (
    <>
      <select aria-label="Font" value={style.font} onChange={(e) => onChange({ font: e.target.value as EditFont })} className={cn(SMALL_INPUT, "pr-7")}>
        {(Object.keys(FONT_LABEL) as EditFont[]).map((f) => (
          <option key={f} value={f}>
            {FONT_LABEL[f]}
          </option>
        ))}
      </select>
      <select aria-label="Font size" value={String(style.size)} onChange={(e) => onChange({ size: Number(e.target.value) })} className={cn(SMALL_INPUT, "pr-7 tabular-nums")}>
        {sizes.map((s) => (
          <option key={s} value={s}>
            {s} pt
          </option>
        ))}
      </select>
      <span className="flex">
        <Toggle on={style.bold} label="Bold" onClick={() => onChange({ bold: !style.bold })}>
          <Bold className="size-4" />
        </Toggle>
        <Toggle on={style.italic} label="Italic" onClick={() => onChange({ italic: !style.italic })}>
          <Italic className="size-4" />
        </Toggle>
        <Toggle on={style.underline} label="Underline" onClick={() => onChange({ underline: !style.underline })}>
          <Underline className="size-4" />
        </Toggle>
      </span>
      <ColorPick label="Colour" value={style.color} onChange={(c) => c && onChange({ color: c })} />
    </>
  );
}

const SHAPES: Array<{ value: ShapeKind; label: string; icon: ReactNode }> = [
  { value: "rect", label: "Rectangle", icon: <Square className="size-3.5" /> },
  { value: "ellipse", label: "Ellipse", icon: <Circle className="size-3.5" /> },
  { value: "line", label: "Line", icon: <Minus className="size-3.5" /> },
  { value: "arrow", label: "Arrow", icon: <MoveUpRight className="size-3.5" /> },
];
const MARKS: Array<{ value: MarkKind; label: string; icon: ReactNode }> = [
  { value: "highlight", label: "Highlight", icon: <Highlighter className="size-3.5" /> },
  { value: "strike", label: "Strike out", icon: <Strikethrough className="size-3.5" /> },
  { value: "underline", label: "Underline", icon: <Underline className="size-3.5" /> },
];
const LINK_TYPES: Array<{ value: LinkType; label: string; placeholder: string }> = [
  { value: "url", label: "Web address", placeholder: "https://example.com" },
  { value: "email", label: "Email", placeholder: "name@example.com" },
  { value: "phone", label: "Phone", placeholder: "+1 555 123 4567" },
  { value: "page", label: "Page in this PDF", placeholder: "Page number" },
];
const FIELD_TYPES = (Object.keys(FIELD_LABEL) as EditFieldType[]).map((f) => ({ value: f, label: FIELD_LABEL[f] }));

const TOOL_HINT: Record<Tool, string> = {
  select: "Click any text to retype it. Click an item to select it, drag to move it. Fill in form fields right on the page.",
  text: "Click any existing text to edit it, or click an empty spot to add new text.",
  link: "Drag a box over the area that should be clickable.",
  field: "Click or drag on the page to add a fillable form field.",
  whiteout: "Drag a box over anything you want to hide.",
  shape: "Drag on the page to draw the shape.",
  mark: "Drag across text to mark it, or click a line of text.",
  ink: "Draw freehand on the page.",
};

/** Settings for the selected item, or for what the current tool will create. */
function ContextBar() {
  const ed = useEditor();
  const sel = ed.state.objects.find((o) => o.id === ed.selectedId) ?? null;
  const d = ed.defaults;

  function patch(p: Partial<EditObject>, key: string) {
    if (sel) ed.update(sel.id, (o) => ({ ...o, ...p }) as EditObject, `prop:${sel.id}:${key}`);
  }

  const rows: ReactNode[] = [];
  const kind = sel?.kind ?? ed.tool;

  if (kind === "text") {
    const style: TextStyle = sel?.kind === "text" ? sel : d.text;
    rows.push(
      <TextControls
        key="text"
        style={style}
        onChange={(p) => {
          patch(p, Object.keys(p)[0]);
          ed.setDefaults((x) => ({ ...x, text: { ...x.text, ...p } }));
        }}
      />,
    );
    if (sel?.kind === "text") {
      const bad = unsupportedChars(sel.text);
      if (bad.length) rows.push(<span key="warn" className="text-xs text-danger">Can&apos;t be saved with this font: {bad.slice(0, 6).join(" ")} (shown as ?)</span>);
    }
  } else if (kind === "whiteout") {
    const color = sel?.kind === "whiteout" ? sel.color : d.whiteout;
    rows.push(
      <ColorPick
        key="c"
        label="Fill"
        value={color}
        onChange={(c) => {
          if (!c) return;
          patch({ color: c }, "color");
          ed.setDefaults((x) => ({ ...x, whiteout: c }));
        }}
      />,
    );
  } else if (kind === "shape") {
    const s = sel?.kind === "shape" ? sel : d.shape;
    const set = (p: Partial<typeof d.shape>) => {
      patch(p, Object.keys(p)[0]);
      ed.setDefaults((x) => ({ ...x, shape: { ...x.shape, ...p } }));
    };
    if (!sel) rows.push(<Choice key="kind" value={s.shape} options={SHAPES} onChange={(shape) => set({ shape })} />);
    rows.push(<ColorPick key="stroke" label="Border" value={s.stroke} onChange={(c) => c && set({ stroke: c })} />);
    if (s.shape === "rect" || s.shape === "ellipse") rows.push(<ColorPick key="fill" label="Fill" allowNone value={s.fill} onChange={(fill) => set({ fill })} />);
    rows.push(
      <select key="w" aria-label="Border width" value={String(s.width)} onChange={(e) => set({ width: Number(e.target.value) })} className={cn(SMALL_INPUT, "pr-7")}>
        {[0, 0.5, 1, 2, 3, 4, 6, 8].map((w) => (
          <option key={w} value={w}>
            {w === 0 ? "No border" : `${w} pt`}
          </option>
        ))}
      </select>,
    );
  } else if (kind === "mark") {
    const m = sel?.kind === "mark" ? sel : d.mark;
    if (!sel)
      rows.push(
        <Choice
          key="kind"
          value={m.mark}
          options={MARKS}
          onChange={(mark) => {
            ed.setDefaults((x) => ({ ...x, mark: { mark, color: x.mark.mark === mark ? x.mark.color : MARK_COLORS[mark] } }));
            if (ed.tool !== "mark") ed.setTool("mark");
          }}
        />,
      );
    rows.push(
      <ColorPick
        key="c"
        label="Colour"
        value={m.color}
        onChange={(c) => {
          if (!c) return;
          patch({ color: c }, "color");
          ed.setDefaults((x) => ({ ...x, mark: { ...x.mark, color: c } }));
        }}
      />,
    );
    if (!sel) rows.push(<span key="or" className="text-xs text-fg-subtle">or draw freehand:</span>, <InkChoice key="ink" />);
  } else if (kind === "ink") {
    const k = sel?.kind === "ink" ? sel : d.ink;
    const set = (p: Partial<typeof d.ink>) => {
      patch(p, Object.keys(p)[0]);
      ed.setDefaults((x) => ({ ...x, ink: { ...x.ink, ...p } }));
    };
    if (!sel) rows.push(<InkChoice key="ink" />);
    rows.push(<ColorPick key="c" label="Colour" value={k.color} onChange={(c) => c && set({ color: c })} />);
    rows.push(
      <select key="w" aria-label="Pen width" value={String(k.width)} onChange={(e) => set({ width: Number(e.target.value) })} className={cn(SMALL_INPUT, "pr-7")}>
        {[1, 2, 3, 4, 6, 8, 12, 16].map((w) => (
          <option key={w} value={w}>
            {w} pt
          </option>
        ))}
      </select>,
    );
  } else if (kind === "link") {
    const type = sel?.kind === "link" ? sel.linkType : d.link;
    rows.push(
      <select
        key="type"
        aria-label="Link to"
        value={type}
        onChange={(e) => {
          const linkType = e.target.value as LinkType;
          patch({ linkType }, "type");
          ed.setDefaults((x) => ({ ...x, link: linkType }));
        }}
        className={cn(SMALL_INPUT, "pr-7")}
      >
        {LINK_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>,
    );
    if (sel?.kind === "link") {
      const pageNum = Number(sel.value);
      const badPage = type === "page" && sel.value.trim() !== "" && !(Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= ed.state.pages.length);
      rows.push(
        <input
          key="v"
          autoFocus={!sel.value}
          aria-label="Link target"
          type={type === "page" ? "number" : type === "email" ? "email" : type === "phone" ? "tel" : "url"}
          min={type === "page" ? 1 : undefined}
          max={type === "page" ? ed.state.pages.length : undefined}
          placeholder={LINK_TYPES.find((t) => t.value === type)!.placeholder}
          value={sel.value}
          aria-invalid={badPage || undefined}
          onChange={(e) => patch({ value: e.target.value }, "value")}
          className={cn(SMALL_INPUT, type === "page" ? "w-28" : "w-64 max-w-full", badPage && "border-danger")}
        />,
      );
      if (badPage) rows.push(<span key="bad" className="text-xs text-danger">This PDF has {ed.state.pages.length} page{ed.state.pages.length === 1 ? "" : "s"}. Pick a page from 1 to {ed.state.pages.length}; otherwise the link is left out.</span>);
      else if (type === "page" && !sel.value) rows.push(<span key="empty" className="text-xs text-fg-subtle">Type a page number from 1 to {ed.state.pages.length}.</span>);
    }
  } else if (kind === "field") {
    if (sel?.kind === "field") {
      rows.push(
        <label key="n" className="flex items-center gap-1.5 text-xs text-fg-muted">
          Name
          <input aria-label="Field name" value={sel.name} onChange={(e) => patch({ name: e.target.value }, "name")} className={cn(SMALL_INPUT, "w-36")} />
        </label>,
      );
      if (sel.field === "dropdown") {
        rows.push(
          <label key="o" className="flex items-center gap-1.5 text-xs text-fg-muted">
            Options
            <input
              aria-label="Options, separated by commas"
              title="Separate options with commas"
              defaultValue={sel.options.join(", ")}
              onChange={(e) => patch({ options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }, "options")}
              className={cn(SMALL_INPUT, "w-56")}
            />
          </label>,
        );
      }
      if (sel.field === "radio")
        rows.push(
          <label key="v" className="flex items-center gap-1.5 text-xs text-fg-muted">
            Value
            <input aria-label="Radio button value" value={sel.value} onChange={(e) => patch({ value: e.target.value }, "value")} className={cn(SMALL_INPUT, "w-28")} />
          </label>,
        );
      if (sel.field === "text" || sel.field === "multiline")
        rows.push(<input key="v" aria-label="Default text" placeholder="Default text (optional)" value={sel.value} onChange={(e) => patch({ value: e.target.value }, "value")} className={cn(SMALL_INPUT, "w-44")} />);
      if (sel.field === "checkbox" || sel.field === "radio")
        rows.push(
          <label key="c" className="flex items-center gap-1.5 text-xs text-fg-muted cursor-pointer">
            <input type="checkbox" checked={sel.checked} onChange={(e) => patch({ checked: e.target.checked }, "checked")} className="size-4" />
            Checked
          </label>,
        );
      if (sel.field === "radio") rows.push(<span key="h" className="text-xs text-fg-subtle">Radio buttons with the same name form one group.</span>);
    } else {
      rows.push(
        <select key="f" aria-label="Field type" value={d.field} onChange={(e) => ed.setDefaults((x) => ({ ...x, field: e.target.value as EditFieldType }))} className={cn(SMALL_INPUT, "pr-7")}>
          {FIELD_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>,
      );
    }
  }

  return (
    <div className="flex min-h-12 flex-wrap items-center gap-2 border-t border-border px-3 py-2">
      {sel && <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-fg-subtle">{describe(sel)}</span>}
      {rows}
      {!sel && <span className="text-xs text-fg-muted">{TOOL_HINT[ed.tool]}</span>}
      {sel && (
        <button
          type="button"
          onClick={() => ed.remove(sel.id)}
          className="ml-auto flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-danger hover:bg-danger-soft cursor-pointer pointer-coarse:h-10"
        >
          <Trash2 className="size-3.5" aria-hidden /> Delete
        </button>
      )}
    </div>
  );
}

function InkChoice() {
  const ed = useEditor();
  const value = ed.tool === "ink" ? (ed.defaults.ink.highlighter ? "highlighter" : "pen") : "";
  return (
    <Choice
      value={value as "pen" | "highlighter"}
      options={[
        { value: "pen", label: "Pen", icon: <PenLine className="size-3.5" /> },
        { value: "highlighter", label: "Marker", icon: <Highlighter className="size-3.5" /> },
      ]}
      onChange={(v) => {
        const highlighter = v === "highlighter";
        ed.setDefaults((x) => ({ ...x, ink: highlighter ? { color: "#facc15", width: 12, highlighter } : { color: "#1d4ed8", width: 2, highlighter } }));
        ed.setTool("ink");
      }}
    />
  );
}

export interface FindState {
  open: boolean;
  query: string;
  replace: string;
  matchCase: boolean;
  count: number;
}

export function Toolbar({
  onImage,
  onSign,
  undo,
  redo,
  canUndo,
  canRedo,
  zoomPercent,
  onZoom,
  find,
  setFind,
  onReplaceAll,
}: {
  onImage: () => void;
  onSign: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  zoomPercent: number;
  onZoom: (dir: -1 | 0 | 1) => void;
  find: FindState;
  setFind: (f: Partial<FindState>) => void;
  onReplaceAll: () => void;
}) {
  const ed = useEditor();
  const t = ed.tool;
  const pick = (tool: Tool) => {
    ed.setTool(tool);
    ed.select(null);
  };
  return (
    <div className="sticky top-16 z-30 rounded-2xl border border-border bg-surface/95 shadow-card backdrop-blur" role="toolbar" aria-label="PDF editor tools">
      <div className="flex items-center gap-0.5 overflow-x-auto px-2 py-1.5">
        <ToolButton label="Select" icon={<MousePointer2 className="size-4" />} active={t === "select"} onClick={() => pick("select")} />
        <ToolButton label="Text" icon={<Type className="size-4" />} active={t === "text"} onClick={() => pick("text")} />
        <ToolButton label="Links" icon={<Link2 className="size-4" />} active={t === "link"} onClick={() => pick("link")} />
        <ToolButton label="Forms" icon={<TextCursorInput className="size-4" />} active={t === "field"} onClick={() => pick("field")} />
        <ToolButton label="Images" icon={<ImagePlus className="size-4" />} onClick={onImage} />
        <ToolButton label="Sign" icon={<Signature className="size-4" />} onClick={onSign} />
        <ToolButton label="Whiteout" icon={<Eraser className="size-4" />} active={t === "whiteout"} onClick={() => pick("whiteout")} />
        <ToolButton label="Annotate" icon={<Highlighter className="size-4" />} active={t === "mark" || t === "ink"} onClick={() => pick("mark")} />
        <ToolButton label="Shapes" icon={<Shapes className="size-4" />} active={t === "shape"} onClick={() => pick("shape")} />
        <span className="mx-1 h-6 w-px shrink-0 bg-border" aria-hidden />
        <IconButton label="Find and replace" active={find.open} onClick={() => setFind({ open: !find.open })}>
          <Search className="size-4" />
        </IconButton>
        <IconButton label="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
          <Undo2 className="size-4" />
        </IconButton>
        <IconButton label="Redo (Ctrl+Y)" onClick={redo} disabled={!canRedo}>
          <Redo2 className="size-4" />
        </IconButton>
        <span className="ml-auto flex shrink-0 items-center gap-0.5 pl-2">
          <IconButton label="Zoom out" onClick={() => onZoom(-1)}>
            <ZoomOut className="size-4" />
          </IconButton>
          <span className="w-11 text-center text-xs tabular-nums text-fg-muted">{zoomPercent}%</span>
          <IconButton label="Zoom in" onClick={() => onZoom(1)}>
            <ZoomIn className="size-4" />
          </IconButton>
          <IconButton label="Fit to width" onClick={() => onZoom(0)}>
            <Maximize2 className="size-4" />
          </IconButton>
        </span>
      </div>

      {find.open && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border px-3 py-2">
          <input autoFocus aria-label="Find" placeholder="Find text" value={find.query} onChange={(e) => setFind({ query: e.target.value })} className={cn(SMALL_INPUT, "w-44")} />
          <input aria-label="Replace with" placeholder="Replace with" value={find.replace} onChange={(e) => setFind({ replace: e.target.value })} className={cn(SMALL_INPUT, "w-44")} />
          <label className="flex items-center gap-1.5 text-xs text-fg-muted cursor-pointer">
            <input type="checkbox" checked={find.matchCase} onChange={(e) => setFind({ matchCase: e.target.checked })} className="size-4" />
            Match case
          </label>
          <span className="text-xs tabular-nums text-fg-muted" aria-live="polite">
            {find.query ? `${find.count} match${find.count === 1 ? "" : "es"}` : ""}
          </span>
          <button
            type="button"
            onClick={onReplaceAll}
            disabled={!find.query || find.count === 0}
            className="flex h-8 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-fg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer pointer-coarse:h-10"
          >
            Replace all
          </button>
        </div>
      )}

      <ContextBar />
    </div>
  );
}
