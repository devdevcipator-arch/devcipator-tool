import type { EditOp, EditPayload, FormValue } from "@/lib/pdf/api";
import { BASELINE, LINE_HEIGHT, type EditObject, type EditorState, type ShapeObj } from "./model";

const n = (v: number) => Math.round(v * 100) / 100;

/** SVG path data for a shape, in page points. Arrows return the shaft and the head separately. */
export function shapePaths(s: Pick<ShapeObj, "shape" | "x" | "y" | "w" | "h" | "width">): { line: string; head?: string } {
  const { x, y, w, h } = s;
  if (s.shape === "rect") {
    const [x1, y1] = [Math.min(x, x + w), Math.min(y, y + h)];
    return { line: `M ${n(x1)} ${n(y1)} h ${n(Math.abs(w))} v ${n(Math.abs(h))} h ${n(-Math.abs(w))} Z` };
  }
  if (s.shape === "ellipse") {
    const rx = Math.abs(w) / 2;
    const ry = Math.abs(h) / 2;
    const cx = Math.min(x, x + w) + rx;
    const cy = Math.min(y, y + h) + ry;
    return { line: `M ${n(cx - rx)} ${n(cy)} A ${n(rx)} ${n(ry)} 0 1 0 ${n(cx + rx)} ${n(cy)} A ${n(rx)} ${n(ry)} 0 1 0 ${n(cx - rx)} ${n(cy)} Z` };
  }
  if (s.shape === "line") return { line: `M ${n(x)} ${n(y)} L ${n(x + w)} ${n(y + h)}` };
  // Arrow: the shaft stops short of the tip so the round cap doesn't poke through the head.
  const len = Math.hypot(w, h) || 1;
  const [ux, uy] = [w / len, h / len];
  const head = Math.min(len * 0.6, Math.max(8, s.width * 4));
  const tip = { x: x + w, y: y + h };
  const back = { x: tip.x - ux * head, y: tip.y - uy * head };
  const half = head * 0.5;
  const left = { x: back.x - uy * half, y: back.y + ux * half };
  const right = { x: back.x + uy * half, y: back.y - ux * half };
  return {
    line: `M ${n(x)} ${n(y)} L ${n(back.x + ux * s.width * 0.5)} ${n(back.y + uy * s.width * 0.5)}`,
    head: `M ${n(tip.x)} ${n(tip.y)} L ${n(left.x)} ${n(left.y)} L ${n(right.x)} ${n(right.y)} Z`,
  };
}

export function inkPath(points: number[]): string {
  if (points.length < 4) {
    // A single click: a dot.
    const [x, y] = points;
    return `M ${n(x)} ${n(y)} L ${n(x + 0.01)} ${n(y)}`;
  }
  let d = `M ${n(points[0])} ${n(points[1])}`;
  for (let i = 2; i < points.length; i += 2) d += ` L ${n(points[i])} ${n(points[i + 1])}`;
  return d;
}

/** Strike and underline lines for a marked box. */
export function markLine(mark: "strike" | "underline", r: { x: number; y: number; w: number; h: number }) {
  const y = mark === "strike" ? r.y + r.h * 0.55 : r.y + r.h * 0.92;
  return { y, width: Math.max(0.75, r.h * 0.08) };
}

function opsFor(o: EditObject, page: number, images: EditPayload["images"], pageIndex: (key: string) => number): EditOp[] {
  switch (o.kind) {
    case "text": {
      const ops: EditOp[] = [];
      if (o.cover) ops.push({ kind: "rect", page, ...o.cover });
      if (o.text.trim()) {
        ops.push({
          kind: "text",
          page,
          x: o.x,
          baseline: o.y + BASELINE[o.font] * o.size,
          lineHeight: LINE_HEIGHT * o.size,
          lines: o.text.split("\n"),
          font: o.font,
          bold: o.bold,
          italic: o.italic,
          size: o.size,
          color: o.color,
          underline: o.underline,
        });
      }
      return ops;
    }
    case "whiteout":
      return [{ kind: "rect", page, x: o.x, y: o.y, w: o.w, h: o.h, color: o.color }];
    case "image":
      images.push({ bytes: o.bytes, format: o.format });
      return [{ kind: "image", page, x: o.x, y: o.y, w: o.w, h: o.h, image: images.length - 1 }];
    case "shape": {
      const { line, head } = shapePaths(o);
      const closed = o.shape === "rect" || o.shape === "ellipse";
      const ops: EditOp[] = [{ kind: "path", page, d: line, stroke: o.width > 0 ? o.stroke : undefined, fill: closed && o.fill ? o.fill : undefined, width: o.width, opacity: 1, multiply: false }];
      if (head) ops.push({ kind: "path", page, d: head, fill: o.stroke, stroke: o.stroke, width: Math.min(o.width, 1), opacity: 1, multiply: false });
      return ops;
    }
    case "mark":
      return o.rects.map((r): EditOp => {
        if (o.mark === "highlight") return { kind: "path", page, d: `M ${n(r.x)} ${n(r.y)} h ${n(r.w)} v ${n(r.h)} h ${n(-r.w)} Z`, fill: o.color, width: 0, opacity: 0.45, multiply: true };
        const { y, width } = markLine(o.mark, r);
        return { kind: "path", page, d: `M ${n(r.x)} ${n(y)} L ${n(r.x + r.w)} ${n(y)}`, stroke: o.color, width, opacity: 1, multiply: false };
      });
    case "ink":
      return [{ kind: "path", page, d: inkPath(o.points), stroke: o.color, width: o.width, opacity: o.highlighter ? 0.45 : 1, multiply: o.highlighter }];
    case "link": {
      const v = o.value.trim();
      if (!v) return [];
      if (o.linkType === "page") {
        const target = pageIndex(v);
        return target < 0 ? [] : [{ kind: "link", page, x: o.x, y: o.y, w: o.w, h: o.h, target: { type: "page", page: target } }];
      }
      const uri = o.linkType === "email" ? `mailto:${v}` : o.linkType === "phone" ? `tel:${v.replace(/[^\d+]/g, "")}` : v;
      return [{ kind: "link", page, x: o.x, y: o.y, w: o.w, h: o.h, target: { type: "uri", uri } }];
    }
    case "field":
      return [{ kind: "field", page, x: o.x, y: o.y, w: o.w, h: o.h, type: o.field, name: o.name, options: o.options, value: o.value, checked: o.checked }];
  }
}

export function buildPayload(state: EditorState, form: Record<string, FormValue>, flattenForm: boolean): EditPayload {
  const index = new Map(state.pages.map((p, i) => [p.key, i]));
  const images: EditPayload["images"] = [];
  // Link targets are typed as 1-based page numbers.
  const pageIndex = (v: string) => {
    const num = Number.parseInt(v, 10);
    return num >= 1 && num <= state.pages.length ? num - 1 : -1;
  };
  const ops = state.objects.flatMap((o) => {
    const page = index.get(o.page);
    return page == null ? [] : opsFor(o, page, images, pageIndex);
  });
  return { pages: state.pages.map(({ src, width, height }) => ({ src, width, height })), ops, images, form, flattenForm };
}

/** Pages whose original text is hidden under an edit or whiteout (candidates for "remove covered text"). */
export function coveredPages(state: EditorState): number[] {
  const keys = new Set(state.objects.filter((o) => o.kind === "whiteout" || (o.kind === "text" && o.cover)).map((o) => o.page));
  return state.pages.flatMap((p, i) => (keys.has(p.key) ? [i] : []));
}
