import type { PDFPageProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
import { getPdfjs } from "@/lib/pdf/pdfjs";
import type { EditFont, FormValue } from "@/lib/pdf/api";
import { cssFont, type Box } from "./model";

/** The part of PDF.js's TextItem this file reads (the type isn't exported from the package root). */
type TextItem = { str: string; transform: number[]; width: number; fontName: string };

/** A line (or a same-style part of one) of the page's original text, in display points. */
export interface TextRun extends Box {
  id: string;
  baseline: number;
  size: number;
  text: string;
  font: EditFont;
  bold: boolean;
  italic: boolean;
}

interface Piece {
  str: string;
  x: number;
  base: number;
  w: number;
  size: number;
  asc: number;
  desc: number;
  fontName: string;
}

interface FontFacts {
  font: EditFont;
  bold: boolean;
  italic: boolean;
}

/** Guesses the closest standard font from the embedded font's name and flags. */
function fontFacts(page: PDFPageProxy, fontName: string, family: string | undefined): FontFacts {
  let raw: Record<string, unknown> | null = null;
  try {
    if (page.commonObjs.has(fontName)) raw = page.commonObjs.get(fontName) as Record<string, unknown>;
  } catch {
    raw = null;
  }
  const name = String(raw?.name ?? raw?.fallbackName ?? "").replace(/^[A-Z]{6}\+/, "");
  const bold = raw?.bold === true || raw?.black === true || /bold|black|heavy|semibold|demi/i.test(name);
  const italic = raw?.italic === true || /italic|oblique/i.test(name);
  let font: EditFont = "helvetica";
  if (raw?.isMonospace === true || /courier|mono|consol|menlo/i.test(name) || family === "monospace") font = "courier";
  else if (/sans|arial|helvet|calibri|verdana|tahoma|segoe|roboto|inter|gothic|futura|lato|open/i.test(name)) font = "helvetica";
  else if (/times|serif|roman|georgia|garamond|cambria|book|minion|palatino|baskerville/i.test(name) || raw?.isSerifFont === true || family === "serif") font = "times";
  return { font, bold, italic };
}

/**
 * Reads the page's text as editable runs: pieces on the same baseline, in the same font and close together,
 * become one run. Rotated text is skipped (it can't be retyped in place).
 */
export async function extractRuns(page: PDFPageProxy, src: number): Promise<TextRun[]> {
  const { Util } = await getPdfjs();
  const vp = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const pieces: Piece[] = [];
  for (const item of content.items) {
    if (!("str" in item) || !item.str) continue;
    const it = item as TextItem;
    const tx = Util.transform(vp.transform, it.transform) as number[];
    const size = Math.hypot(tx[2], tx[3]);
    if (!size || Math.abs(tx[1]) > size * 0.01 || Math.abs(tx[2]) > size * 0.01 || tx[0] <= 0 || tx[3] >= 0) continue;
    const style = content.styles[it.fontName];
    const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
    const asc = Math.min(1.1, Math.max(0.6, num(style?.ascent, 0) || 0.8));
    const desc = Math.min(0, Math.max(-0.4, num(style?.descent, -0.2)));
    pieces.push({ str: it.str, x: tx[4], base: tx[5], w: it.width, size, asc, desc, fontName: it.fontName });
  }
  pieces.sort((a, b) => (Math.abs(a.base - b.base) < Math.min(a.size, b.size) * 0.3 ? a.x - b.x : a.base - b.base));

  const facts = new Map<string, FontFacts>();
  const factsOf = (p: Piece) => {
    if (!facts.has(p.fontName)) facts.set(p.fontName, fontFacts(page, p.fontName, content.styles[p.fontName]?.fontFamily));
    return facts.get(p.fontName)!;
  };

  type Building = { pieces: Piece[]; text: string; x: number; end: number; facts: FontFacts };
  const groups: Building[] = [];
  for (const p of pieces) {
    const blank = !p.str.trim();
    const last = groups[groups.length - 1];
    const lastPiece = last?.pieces[last.pieces.length - 1];
    const gap = last ? p.x - last.end : 0;
    const sameLine = last && Math.abs(lastPiece!.base - p.base) < Math.min(lastPiece!.size, p.size) * 0.3 && Math.abs(lastPiece!.size / p.size - 1) < 0.15;
    const f = factsOf(p);
    const sameStyle = last && (blank || (last.facts.font === f.font && last.facts.bold === f.bold && last.facts.italic === f.italic));
    if (last && sameLine && sameStyle && gap < p.size * 1.2 && gap > -p.size * 0.5) {
      if (gap > p.size * 0.15 && !last.text.endsWith(" ") && !p.str.startsWith(" ")) last.text += " ";
      last.text += p.str;
      last.end = Math.max(last.end, p.x + p.w);
      if (!blank) last.pieces.push(p);
    } else if (!blank) {
      groups.push({ pieces: [p], text: p.str, x: p.x, end: p.x + p.w, facts: f });
    }
  }

  return groups
    .map((g, i) => {
      const size = Math.max(...g.pieces.map((p) => p.size));
      const base = g.pieces[0].base;
      const asc = Math.max(...g.pieces.map((p) => p.asc));
      const desc = Math.min(...g.pieces.map((p) => p.desc));
      return {
        id: `${src}:${i}`,
        x: g.x,
        y: base - asc * size,
        w: g.end - g.x,
        h: (asc - desc) * size,
        baseline: base,
        size: Math.round(size * 10) / 10,
        text: g.text.replace(/\s+/g, " ").trim(),
        ...g.facts,
      };
    })
    .filter((r) => r.text && r.w > 0);
}

const toHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");

/**
 * Picks a run's text and background colours from the rendered page: the most common colour in the box is the
 * background, the pixel furthest from it is the ink.
 */
export function sampleColors(canvas: HTMLCanvasElement, box: Box, pageWidth: number): { fg: string; bg: string } {
  const k = canvas.width / pageWidth;
  const x = Math.max(0, Math.floor(box.x * k));
  const y = Math.max(0, Math.floor(box.y * k));
  const w = Math.min(canvas.width - x, Math.ceil(box.w * k));
  const h = Math.min(canvas.height - y, Math.ceil(box.h * k));
  if (w <= 0 || h <= 0) return { fg: "#000000", bg: "#ffffff" };
  const d = canvas.getContext("2d", { willReadFrequently: true })!.getImageData(x, y, w, h).data;
  const counts = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i < d.length; i += 4) {
    const key = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
    const c = counts.get(key);
    if (c) c.n++;
    else counts.set(key, { n: 1, r: d[i], g: d[i + 1], b: d[i + 2] });
  }
  let bg = { n: 0, r: 255, g: 255, b: 255 };
  for (const c of counts.values()) if (c.n > bg.n) bg = c;
  let best = 0;
  let fg = { r: 0, g: 0, b: 0 };
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.abs(d[i] - bg.r) + Math.abs(d[i + 1] - bg.g) + Math.abs(d[i + 2] - bg.b);
    if (dist > best) {
      best = dist;
      fg = { r: d[i], g: d[i + 1], b: d[i + 2] };
    }
  }
  if (best < 60) fg = bg.r + bg.g + bg.b > 384 ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
  return { fg: toHex(fg.r, fg.g, fg.b), bg: toHex(bg.r, bg.g, bg.b) };
}

/** Share of a box's pixels that differ clearly from the background colour. */
function inkShare(d: Uint8ClampedArray, bg: { r: number; g: number; b: number }): number {
  let ink = 0;
  for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg.r) + Math.abs(d[i + 1] - bg.g) + Math.abs(d[i + 2] - bg.b) > 180) ink++;
  return ink / (d.length / 4 || 1);
}

/**
 * Whether a run is drawn heavier than regular text in its font. Catches "fake bold" (text drawn with an outline,
 * as many report generators do) and bold fonts whose names don't say so: the rendered run is compared with the
 * same text drawn in the regular weight at the same size.
 */
export function looksBold(canvas: HTMLCanvasElement, run: TextRun, pageWidth: number, bgHex: string): boolean {
  const k = canvas.width / pageWidth;
  const x = Math.max(0, Math.floor(run.x * k));
  const y = Math.max(0, Math.floor(run.y * k));
  const w = Math.min(canvas.width - x, Math.ceil(run.w * k));
  const h = Math.min(canvas.height - y, Math.ceil(run.h * k));
  // Too small to judge reliably.
  if (w < 8 || h < 6 || run.size * k < 9) return false;
  const bg = { r: parseInt(bgHex.slice(1, 3), 16), g: parseInt(bgHex.slice(3, 5), 16), b: parseInt(bgHex.slice(5, 7), 16) };
  const actual = inkShare(canvas.getContext("2d", { willReadFrequently: true })!.getImageData(x, y, w, h).data, bg);

  const ref = document.createElement("canvas");
  ref.width = w;
  ref.height = h;
  const ctx = ref.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.font = cssFont({ ...run, bold: false }, run.size * k);
  const natural = ctx.measureText(run.text).width || 1;
  ctx.fillStyle = "#000000";
  ctx.setTransform(w / natural, 0, 0, 1, 0, 0);
  ctx.fillText(run.text, 0, (run.baseline - run.y) * k);
  const expected = inkShare(ctx.getImageData(0, 0, w, h).data, { r: 255, g: 255, b: 255 });
  ref.width = 0;
  return expected > 0 && actual / expected > 1.3;
}

let measureCtx: CanvasRenderingContext2D | null = null;

/** x position of every character boundary in a run (length + 1 values), scaled to the run's real width. */
export function charEdges(run: TextRun): number[] {
  measureCtx ??= document.createElement("canvas").getContext("2d")!;
  measureCtx.font = cssFont(run, 100);
  const full = measureCtx.measureText(run.text).width || 1;
  const k = run.w / full;
  const edges = [run.x];
  for (let i = 1; i <= run.text.length; i++) edges.push(run.x + measureCtx.measureText(run.text.slice(0, i)).width * k);
  return edges;
}

/** Text-selection-like boxes for a drag from a to b across the page's runs. */
export function selectRuns(runs: TextRun[], a: { x: number; y: number }, b: { x: number; y: number }): Box[] {
  const top = Math.min(a.y, b.y);
  const bottom = Math.max(a.y, b.y);
  const hit = runs
    .filter((r) => r.y + r.h > top && r.y < bottom)
    .sort((p, q) => p.baseline - q.baseline || p.x - q.x);
  if (!hit.length) return [];
  // Lines: runs sharing a baseline.
  const lines: TextRun[][] = [];
  for (const r of hit) {
    const line = lines[lines.length - 1];
    if (line && Math.abs(line[0].baseline - r.baseline) < r.size * 0.3) line.push(r);
    else lines.push([r]);
  }
  const [start, end] = a.y <= b.y ? [a, b] : [b, a];
  const out: Box[] = [];
  lines.forEach((line, li) => {
    const single = lines.length === 1;
    const fromX = single ? Math.min(a.x, b.x) : li === 0 ? start.x : -Infinity;
    const toX = single ? Math.max(a.x, b.x) : li === lines.length - 1 ? end.x : Infinity;
    for (const r of line) {
      if (r.x + r.w < fromX || r.x > toX) continue;
      const edges = charEdges(r);
      const snap = (x: number, up: boolean) => {
        if (x <= r.x) return r.x;
        if (x >= r.x + r.w) return r.x + r.w;
        let i = edges.findIndex((e) => e >= x);
        if (i < 0) i = edges.length - 1;
        return up ? edges[i] : edges[Math.max(0, i - 1)];
      };
      const x1 = snap(fromX, false);
      const x2 = snap(toX, true);
      if (x2 - x1 > 0.5) out.push({ x: x1, y: r.y, w: x2 - x1, h: r.h });
    }
  });
  return out;
}

/** An interactive field widget of the uploaded PDF, as drawn over the page. */
export interface FormWidget extends Box {
  id: string;
  name: string;
  type: "text" | "checkbox" | "radio" | "choice";
  value: FormValue;
  /** Radio: this button's on-value. Checkbox: its export value. */
  onValue: string;
  options: Array<{ value: string; label: string }>;
  multiline: boolean;
  multiSelect: boolean;
  combo: boolean;
  readOnly: boolean;
  maxLength: number;
  fontSize: number;
  align: "left" | "center" | "right";
}

/** Reads the page's form widgets with PDF.js. Values use pdf-lib's conventions (display text for choices). */
export async function extractWidgets(page: PDFPageProxy): Promise<FormWidget[]> {
  const vp = page.getViewport({ scale: 1 });
  const annots = await page.getAnnotations({ intent: "display" });
  const out: FormWidget[] = [];
  annots.forEach((a, i) => {
    if (a.subtype !== "Widget" || !a.fieldName || a.hidden) return;
    const [x1, y1] = vp.convertToViewportPoint(a.rect[0], a.rect[1]) as number[];
    const [x2, y2] = vp.convertToViewportPoint(a.rect[2], a.rect[3]) as number[];
    const box = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
    const base = {
      id: `${a.id ?? i}`,
      name: a.fieldName as string,
      ...box,
      onValue: "",
      options: [] as Array<{ value: string; label: string }>,
      multiline: false,
      multiSelect: false,
      combo: false,
      readOnly: !!a.readOnly,
      maxLength: a.maxLen ?? 0,
      fontSize: a.defaultAppearanceData?.fontSize ?? 0,
      align: (["left", "center", "right"] as const)[a.textAlignment ?? 0] ?? "left",
    };
    if (a.fieldType === "Tx") {
      out.push({ ...base, type: "text", value: typeof a.fieldValue === "string" ? a.fieldValue : "", multiline: !!a.multiLine });
    } else if (a.fieldType === "Btn" && a.checkBox) {
      out.push({ ...base, type: "checkbox", onValue: String(a.exportValue ?? "Yes"), value: !!a.fieldValue && a.fieldValue !== "Off" });
    } else if (a.fieldType === "Btn" && a.radioButton) {
      out.push({ ...base, type: "radio", onValue: String(a.buttonValue ?? ""), value: typeof a.fieldValue === "string" && a.fieldValue !== "Off" ? a.fieldValue : "" });
    } else if (a.fieldType === "Ch") {
      const options = ((a.options ?? []) as Array<{ exportValue: string; displayValue: string }>).map((o) => ({ value: o.exportValue, label: o.displayValue ?? o.exportValue }));
      const raw = (Array.isArray(a.fieldValue) ? a.fieldValue : a.fieldValue ? [a.fieldValue] : []) as string[];
      const value = raw.map((v) => options.find((o) => o.value === v)?.label ?? v);
      out.push({ ...base, type: "choice", value, options, multiSelect: !!a.multiSelect, combo: !!a.combo });
    }
  });
  return out;
}
