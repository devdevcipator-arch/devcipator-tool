import type { EditFieldType, EditFont } from "@/lib/pdf/api";

/** All geometry is in PDF points on the page as displayed (rotation applied), origin top-left. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TextStyle {
  font: EditFont;
  size: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  color: string;
}

interface Base {
  id: string;
  /** PageEntry.key */
  page: string;
}

/** New text, or a replacement for a line of the original text (then `cover` hides the original). */
export interface TextObj extends Base, TextStyle {
  kind: "text";
  x: number;
  y: number;
  text: string;
  cover?: Box & { color: string };
  /** The original text run this object replaces. */
  runId?: string;
}

export interface ImageObj extends Base, Box {
  kind: "image";
  url: string;
  bytes: Uint8Array;
  format: "png" | "jpg";
}

export interface WhiteoutObj extends Base, Box {
  kind: "whiteout";
  color: string;
}

export type ShapeKind = "rect" | "ellipse" | "line" | "arrow";

/** Lines and arrows run from (x, y) to (x + w, y + h), so w and h may be negative. */
export interface ShapeObj extends Base, Box {
  kind: "shape";
  shape: ShapeKind;
  stroke: string;
  fill: string | null;
  width: number;
}

export type MarkKind = "highlight" | "strike" | "underline";

export interface MarkObj extends Base {
  kind: "mark";
  mark: MarkKind;
  rects: Box[];
  color: string;
}

export interface InkObj extends Base {
  kind: "ink";
  /** Flat list of x, y pairs. */
  points: number[];
  color: string;
  width: number;
  highlighter: boolean;
}

export type LinkType = "url" | "email" | "phone" | "page";

export interface LinkObj extends Base, Box {
  kind: "link";
  linkType: LinkType;
  value: string;
}

export interface FieldObj extends Base, Box {
  kind: "field";
  field: EditFieldType;
  name: string;
  options: string[];
  /** Text value, selected dropdown option, or a radio button's own value. */
  value: string;
  checked: boolean;
}

export type EditObject = TextObj | ImageObj | WhiteoutObj | ShapeObj | MarkObj | InkObj | LinkObj | FieldObj;

export interface PageEntry {
  key: string;
  /** 0-based page in the uploaded file, or null for an inserted blank page. */
  src: number | null;
  width: number;
  height: number;
}

export interface EditorState {
  pages: PageEntry[];
  objects: EditObject[];
}

export type Tool = "select" | "text" | "link" | "field" | "whiteout" | "shape" | "mark" | "ink";

export interface Defaults {
  text: TextStyle;
  whiteout: string;
  shape: { shape: ShapeKind; stroke: string; fill: string | null; width: number };
  mark: { mark: MarkKind; color: string };
  ink: { color: string; width: number; highlighter: boolean };
  field: EditFieldType;
  link: LinkType;
}

export const DEFAULTS: Defaults = {
  text: { font: "helvetica", size: 12, bold: false, italic: false, underline: false, color: "#000000" },
  whiteout: "#ffffff",
  shape: { shape: "rect", stroke: "#e11d48", fill: null, width: 2 },
  mark: { mark: "highlight", color: "#facc15" },
  ink: { color: "#1d4ed8", width: 2, highlighter: false },
  field: "text",
  link: "url",
};

export const MARK_COLORS: Record<MarkKind, string> = { highlight: "#facc15", strike: "#dc2626", underline: "#2563eb" };

export const SWATCHES = ["#000000", "#ffffff", "#6b7280", "#dc2626", "#ea580c", "#facc15", "#16a34a", "#2563eb", "#7c3aed", "#db2777"];

/** CSS stacks that match the PDF standard fonts' metrics (Arial/Liberation Sans ≈ Helvetica, and so on). */
export const CSS_FONT: Record<EditFont, string> = {
  helvetica: "Arial, 'Liberation Sans', Helvetica, sans-serif",
  times: "'Times New Roman', 'Liberation Serif', Times, serif",
  courier: "'Courier New', 'Liberation Mono', Courier, monospace",
};

export const FONT_LABEL: Record<EditFont, string> = { helvetica: "Helvetica", times: "Times", courier: "Courier" };

export const LINE_HEIGHT = 1.2;

/**
 * Distance from the top of a CSS line box (line-height 1.2) to the baseline, as a fraction of the font size.
 * Half-leading plus the font's ascent: Arial 0.905/0.212, Times New Roman 0.891/0.216, Courier New 0.833/0.300.
 */
export const BASELINE: Record<EditFont, number> = {
  helvetica: (LINE_HEIGHT - 1.117) / 2 + 0.905,
  times: (LINE_HEIGHT - 1.107) / 2 + 0.891,
  courier: (LINE_HEIGHT - 1.133) / 2 + 0.833,
};

export function cssFont(s: Pick<TextStyle, "font" | "bold" | "italic">, sizePx: number): string {
  return `${s.italic ? "italic " : ""}${s.bold ? "bold " : ""}${sizePx}px ${CSS_FONT[s.font]}`;
}

/** Characters the standard PDF fonts (WinAnsi) can't save. */
const WIN_ANSI_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");
export function unsupportedChars(text: string): string[] {
  const bad = new Set<string>();
  for (const ch of text) {
    const c = ch.codePointAt(0)!;
    if (ch === "\n" || (c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) || WIN_ANSI_EXTRA.has(ch)) continue;
    bad.add(ch);
  }
  return [...bad];
}

/** Bounding box of any object, for selection outlines and moving. */
export function boundsOf(o: EditObject): Box | null {
  switch (o.kind) {
    case "image":
    case "whiteout":
    case "link":
    case "field":
      return { x: o.x, y: o.y, w: o.w, h: o.h };
    case "shape":
      return { x: Math.min(o.x, o.x + o.w), y: Math.min(o.y, o.y + o.h), w: Math.abs(o.w), h: Math.abs(o.h) };
    case "mark":
      return unionBoxes(o.rects);
    case "ink": {
      const xs = o.points.filter((_, i) => i % 2 === 0);
      const ys = o.points.filter((_, i) => i % 2 === 1);
      const pad = o.width / 2;
      return { x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + pad * 2, h: Math.max(...ys) - Math.min(...ys) + pad * 2 };
    }
    case "text":
      return null;
  }
}

export function unionBoxes(boxes: Box[]): Box | null {
  if (!boxes.length) return null;
  const x1 = Math.min(...boxes.map((b) => b.x));
  const y1 = Math.min(...boxes.map((b) => b.y));
  const x2 = Math.max(...boxes.map((b) => b.x + b.w));
  const y2 = Math.max(...boxes.map((b) => b.y + b.h));
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

/** Moves an object by (dx, dy) points. */
export function translated(o: EditObject, dx: number, dy: number): EditObject {
  switch (o.kind) {
    case "mark":
      return { ...o, rects: o.rects.map((r) => ({ ...r, x: r.x + dx, y: r.y + dy })) };
    case "ink":
      return { ...o, points: o.points.map((v, i) => v + (i % 2 === 0 ? dx : dy)) };
    case "text":
      return { ...o, x: o.x + dx, y: o.y + dy };
    default:
      return { ...o, x: o.x + dx, y: o.y + dy };
  }
}

let measureCtx: CanvasRenderingContext2D | null = null;

/** Width and height of a text object's lines, in points. */
export function textExtent(o: Pick<TextObj, "text" | "font" | "bold" | "italic" | "size">): { w: number; h: number } {
  measureCtx ??= document.createElement("canvas").getContext("2d")!;
  measureCtx.font = cssFont(o, 100);
  const lines = o.text.split("\n");
  const w = Math.max(0, ...lines.map((l) => measureCtx!.measureText(l).width)) * (o.size / 100);
  return { w, h: lines.length * LINE_HEIGHT * o.size };
}

/**
 * Shifts an object back inside its page when part of it would stick out (and be clipped).
 * Replacements for original text stay where the original was.
 */
export function clampToPage(o: EditObject, pageWidth: number, pageHeight: number): EditObject {
  let b: Box | null;
  if (o.kind === "text") {
    if (o.runId) return o;
    b = { x: o.x, y: o.y, ...textExtent(o) };
  } else b = boundsOf(o);
  if (!b) return o;
  const dx = b.w >= pageWidth ? -b.x : b.x < 0 ? -b.x : b.x + b.w > pageWidth ? pageWidth - b.x - b.w : 0;
  const dy = b.h >= pageHeight ? -b.y : b.y < 0 ? -b.y : b.y + b.h > pageHeight ? pageHeight - b.y - b.h : 0;
  return Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01 ? o : translated(o, dx, dy);
}

export function normalizeBox(a: { x: number; y: number }, b: { x: number; y: number }): Box {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

export const FIELD_LABEL: Record<EditFieldType, string> = {
  text: "Text field",
  multiline: "Multiline text",
  checkbox: "Checkbox",
  dropdown: "Dropdown",
  radio: "Radio button",
};

/** Default size of a form field placed with a click, in points. */
export const FIELD_SIZE: Record<EditFieldType, { w: number; h: number }> = {
  text: { w: 160, h: 22 },
  multiline: { w: 220, h: 66 },
  checkbox: { w: 14, h: 14 },
  dropdown: { w: 140, h: 22 },
  radio: { w: 14, h: 14 },
};

export function describe(o: EditObject): string {
  switch (o.kind) {
    case "text":
      return o.runId ? "Edited text" : "Text";
    case "image":
      return "Image";
    case "whiteout":
      return "Whiteout";
    case "shape":
      return { rect: "Rectangle", ellipse: "Ellipse", line: "Line", arrow: "Arrow" }[o.shape];
    case "mark":
      return { highlight: "Highlight", strike: "Strikethrough", underline: "Underline" }[o.mark];
    case "ink":
      return o.highlighter ? "Freehand highlight" : "Drawing";
    case "link":
      return "Link";
    case "field":
      return FIELD_LABEL[o.field];
  }
}
