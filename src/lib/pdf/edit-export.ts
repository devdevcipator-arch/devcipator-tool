/**
 * Edit PDF export, run inside the pdf worker. Every edit arrives in "display space" (points, rotation applied,
 * origin top-left). Each page's drawing is wrapped in one matrix that maps display space onto the page's user
 * space, so edits land where they were placed on screen, also on pages with a /Rotate attribute.
 */
import {
  BlendMode,
  LineCapStyle,
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFName,
  PDFOptionList,
  PDFPage,
  PDFRadioGroup,
  PDFString,
  PDFTextField,
  StandardFonts,
  concatTransformationMatrix,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  type PDFField,
  type PDFFont,
} from "pdf-lib";
import type { WorkerContext } from "@/lib/worker-rpc";
import type { EditFont, EditOp, EditPayload, FormValue, RasterizedPage } from "./api";

type Matrix = [number, number, number, number, number, number];

interface Frame {
  /** Page size as displayed. */
  width: number;
  height: number;
  /** Maps (x, y-up) display coordinates to user space. */
  m: Matrix;
}

function frameOf(page: PDFPage): Frame {
  const { x: bx, y: by, width: W, height: H } = page.getCropBox();
  const r = ((page.getRotation().angle % 360) + 360) % 360;
  if (r === 90) return { width: H, height: W, m: [0, 1, -1, 0, bx + W, by] };
  if (r === 180) return { width: W, height: H, m: [-1, 0, 0, -1, bx + W, by + H] };
  if (r === 270) return { width: H, height: W, m: [0, -1, 1, 0, bx, by + H] };
  return { width: W, height: H, m: [1, 0, 0, 1, bx, by] };
}

/** Display rectangle (top-left origin) → user-space rectangle [x1, y1, x2, y2]. */
function userRect(f: Frame, x: number, y: number, w: number, h: number): [number, number, number, number] {
  const corners = [
    [x, f.height - y],
    [x + w, f.height - y - h],
  ].map(([px, py]) => [f.m[0] * px + f.m[2] * py + f.m[4], f.m[1] * px + f.m[3] * py + f.m[5]]);
  return [
    Math.min(corners[0][0], corners[1][0]),
    Math.min(corners[0][1], corners[1][1]),
    Math.max(corners[0][0], corners[1][0]),
    Math.max(corners[0][1], corners[1][1]),
  ];
}

function hex(color: string) {
  const m = color.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return rgb(0, 0, 0);
  return rgb(parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255);
}

const STANDARD: Record<EditFont, [StandardFonts, StandardFonts, StandardFonts, StandardFonts]> = {
  helvetica: [StandardFonts.Helvetica, StandardFonts.HelveticaBold, StandardFonts.HelveticaOblique, StandardFonts.HelveticaBoldOblique],
  times: [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold, StandardFonts.TimesRomanItalic, StandardFonts.TimesRomanBoldItalic],
  courier: [StandardFonts.Courier, StandardFonts.CourierBold, StandardFonts.CourierOblique, StandardFonts.CourierBoldOblique],
};

class Fonts {
  private cache = new Map<StandardFonts, Promise<{ font: PDFFont; chars: Set<number> }>>();
  private doc: PDFDocument;
  constructor(doc: PDFDocument) {
    this.doc = doc;
  }

  get(family: EditFont, bold: boolean, italic: boolean) {
    const name = STANDARD[family][(bold ? 1 : 0) + (italic ? 2 : 0)];
    let entry = this.cache.get(name);
    if (!entry) {
      entry = this.doc.embedFont(name).then((font) => ({ font, chars: new Set(font.getCharacterSet()) }));
      this.cache.set(name, entry);
    }
    return entry;
  }
}

/** Standard fonts only cover WinAnsi; anything else becomes "?". */
function encodable(text: string, chars: Set<number>): string {
  let out = "";
  for (const ch of text) out += chars.has(ch.codePointAt(0)!) || ch === " " ? ch : "?";
  return out;
}

/** Writes one form value and redraws the field's appearance; returns false when the field rejected it. */
function setField(field: PDFField, value: FormValue, font: PDFFont): boolean {
  try {
    if (field instanceof PDFTextField) {
      const max = field.getMaxLength();
      field.setText(typeof value === "string" ? (max ? value.slice(0, max) : value) : "");
      field.updateAppearances(font);
    } else if (field instanceof PDFCheckBox || field instanceof PDFRadioGroup) {
      if (field instanceof PDFCheckBox) {
        if (value === true) field.check();
        else field.uncheck();
      } else if (typeof value === "string" && value) field.select(value);
      else field.clear();
      // Keep the form's own check marks; only draw default ones where a widget has none.
      if (field.acroField.getWidgets().some((w) => !w.getAppearances())) field.updateAppearances();
    } else if (field instanceof PDFDropdown || field instanceof PDFOptionList) {
      const picked = (Array.isArray(value) ? value : [value]).filter((v): v is string => typeof v === "string" && v !== "");
      if (picked.length) field.select(picked);
      else field.clear();
      field.updateAppearances(font);
    }
    return true;
  } catch {
    return false;
  }
}

function uniqueName(doc: PDFDocument, wanted: string, taken: Set<string>): string {
  const base = wanted.trim().replace(/\./g, "_") || "Field";
  let name = base;
  for (let i = 2; taken.has(name) || doc.getForm().getFieldMaybe(name); i++) name = `${base}_${i}`;
  taken.add(name);
  return name;
}

function withScheme(uri: string): string {
  const t = uri.trim();
  return /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`;
}

export async function applyEdits(data: ArrayBuffer, p: EditPayload, ctx: WorkerContext, load: (d: ArrayBuffer) => Promise<PDFDocument>) {
  ctx.progress(null, "Reading the PDF");
  const doc = await load(data);
  const fonts = new Fonts(doc);

  // 1. Existing form fields, while they still sit on their original pages.
  const changed = Object.entries(p.form);
  if (changed.length || p.flattenForm) {
    ctx.progress(null, "Filling form fields");
    const form = doc.getForm();
    if (form.hasXFA()) form.deleteXFA();
    const { font } = await fonts.get("helvetica", false, false);
    for (const [name, value] of changed) {
      const field = form.getFieldMaybe(name);
      if (field) setField(field, value, font);
    }
    if (p.flattenForm) {
      try {
        form.flatten({ updateFieldAppearances: false });
      } catch (err) {
        throw new Error(`The form could not be flattened (${err instanceof Error ? err.message : String(err)}). Turn off “Flatten form fields” and try again.`);
      }
    }
  }

  // 2. Page structure: drop deleted pages, then insert blanks. Kept pages never change order.
  const keep = new Set(p.pages.flatMap((pg) => (pg.src == null ? [] : [pg.src])));
  for (let i = doc.getPageCount() - 1; i >= 0; i--) if (!keep.has(i)) doc.removePage(i);
  p.pages.forEach((pg, i) => {
    if (pg.src == null) doc.insertPage(i, [pg.width, pg.height]);
  });
  const pages = doc.getPages();

  // 3. Drawing, page by page, in the order the edits were stacked.
  const images = await Promise.all(p.images.map((img) => (img.format === "png" ? doc.embedPng(img.bytes) : doc.embedJpg(img.bytes))));
  const byPage = new Map<number, EditOp[]>();
  for (const op of p.ops) {
    if (!byPage.has(op.page)) byPage.set(op.page, []);
    byPage.get(op.page)!.push(op);
  }
  const radios = new Map<string, PDFRadioGroup>();
  const taken = new Set<string>();
  let done = 0;
  for (const [index, ops] of byPage) {
    ctx.progress(done++ / byPage.size, `Editing page ${index + 1}`);
    const page = pages[index];
    if (!page) continue;
    const f = frameOf(page);
    const H = f.height;
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...f.m));
    for (const op of ops) {
      if (op.kind === "rect") {
        page.drawRectangle({ x: op.x, y: H - op.y - op.h, width: op.w, height: op.h, color: hex(op.color) });
      } else if (op.kind === "text") {
        const { font, chars } = await fonts.get(op.font, op.bold, op.italic);
        const color = hex(op.color);
        op.lines.forEach((raw, i) => {
          const line = encodable(raw, chars);
          if (!line) return;
          const y = H - (op.baseline + i * op.lineHeight);
          page.drawText(line, { x: op.x, y, size: op.size, font, color });
          if (op.underline) {
            const w = font.widthOfTextAtSize(line, op.size);
            const off = op.size * 0.12;
            page.drawLine({ start: { x: op.x, y: y - off }, end: { x: op.x + w, y: y - off }, thickness: Math.max(0.5, op.size * 0.06), color });
          }
        });
      } else if (op.kind === "image") {
        page.drawImage(images[op.image], { x: op.x, y: H - op.y - op.h, width: op.w, height: op.h });
      } else if (op.kind === "path") {
        page.drawSvgPath(op.d, {
          x: 0,
          y: H,
          color: op.fill ? hex(op.fill) : undefined,
          opacity: op.opacity,
          borderColor: op.stroke ? hex(op.stroke) : undefined,
          borderWidth: op.stroke ? op.width : 0,
          borderOpacity: op.opacity,
          borderLineCap: LineCapStyle.Round,
          blendMode: op.multiply ? BlendMode.Multiply : undefined,
        });
      }
    }
    page.pushOperators(popGraphicsState());

    // Annotations live outside the content stream, in user space.
    for (const op of ops) {
      if (op.kind === "link") {
        const rect = userRect(f, op.x, op.y, op.w, op.h);
        const target = op.target.type === "page" ? pages[op.target.page] : null;
        if (op.target.type === "page" && !target) continue;
        const action = op.target.type === "uri" ? { A: doc.context.obj({ S: "URI", URI: PDFString.of(withScheme(op.target.uri)) }) } : { Dest: [target!.ref, PDFName.of("Fit")] };
        const annot = doc.context.obj({ Type: "Annot", Subtype: "Link", Rect: rect, Border: [0, 0, 0], ...action });
        page.node.addAnnot(doc.context.register(annot));
      } else if (op.kind === "field") {
        const [x1, y1, x2, y2] = userRect(f, op.x, op.y, op.w, op.h);
        const place = { x: x1, y: y1, width: x2 - x1, height: y2 - y1, borderWidth: 1, borderColor: rgb(0.55, 0.55, 0.6) };
        const form = doc.getForm();
        const { font } = await fonts.get("helvetica", false, false);
        if (op.type === "radio") {
          let group = radios.get(op.name);
          if (!group) {
            group = form.createRadioGroup(uniqueName(doc, op.name, taken));
            radios.set(op.name, group);
          }
          const value = op.value.trim() || `Choice${group.getOptions().length + 1}`;
          group.addOptionToPage(value, page, place);
          if (op.checked) group.select(value);
        } else if (op.type === "checkbox") {
          const box = form.createCheckBox(uniqueName(doc, op.name, taken));
          box.addToPage(page, place);
          if (op.checked) box.check();
        } else if (op.type === "dropdown") {
          const dd = form.createDropdown(uniqueName(doc, op.name, taken));
          const options = op.options.map((o) => encodable(o, new Set(font.getCharacterSet()))).filter(Boolean);
          dd.addOptions(options);
          if (options.includes(op.value)) dd.select(op.value);
          dd.addToPage(page, { ...place, font });
        } else {
          const tf = form.createTextField(uniqueName(doc, op.name, taken));
          if (op.type === "multiline") tf.enableMultiline();
          if (op.value) tf.setText(encodable(op.value, new Set(font.getCharacterSet())));
          // The font size lives in the widget's appearance, so it can only be set once the field is on the page.
          tf.addToPage(page, { ...place, font });
          tf.setFontSize(op.type === "multiline" ? 11 : Math.max(6, Math.min(14, (y2 - y1) * 0.6)));
          tf.updateAppearances(font);
        }
      }
    }
  }

  ctx.progress(0.97, "Saving");
  return doc;
}

/** Swaps each listed page's content for an image of it. Annotations (links, form fields) stay. */
export async function rasterize(doc: PDFDocument, pages: RasterizedPage[], ctx: WorkerContext) {
  for (let i = 0; i < pages.length; i++) {
    ctx.progress(i / pages.length, `Locking page ${pages[i].index + 1}`);
    const page = doc.getPage(pages[i].index);
    const img = await doc.embedJpg(pages[i].jpg);
    page.node.delete(PDFName.of("Contents"));
    page.node.set(PDFName.of("Resources"), doc.context.obj({}));
    const f = frameOf(page);
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...f.m));
    page.drawImage(img, { x: 0, y: 0, width: f.width, height: f.height });
    page.pushOperators(popGraphicsState());
  }
}
