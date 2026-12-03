export interface PdfInfo {
  pageCount: number;
  encrypted: boolean;
}

export interface OrganizedPage {
  /** 0-based index in the source document. */
  index: number;
  /** Extra clockwise rotation in degrees (multiple of 90). */
  rotate: number;
}

/** A page made from an encoded raster image (JPEG or PNG). */
export interface RasterPage {
  bytes: Uint8Array;
  format: "jpg" | "png";
  pixelWidth: number;
  pixelHeight: number;
  /** Page box in points; the image is fitted inside (minus margin) and centred. */
  pageWidth: number;
  pageHeight: number;
  margin: number;
}

/** Rectangle on the page as displayed (rotation applied), normalised 0..1 from the top-left. */
export interface DisplayRect {
  pageIndex: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

export type TotalMode = "file" | "numbered" | "last";

export type NumberPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export interface PageNumberOptions {
  /** Supports {n} (page number) and {total}. */
  format: string;
  position: NumberPosition;
  fontSize: number;
  /** Hex colour, e.g. #333333 */
  color: string;
  /** Distance from the page edge in points. */
  margin: number;
  /** 0-based index of the first page that gets a number. */
  fromPage: number;
  /** Number printed on that first numbered page. */
  startAt: number;
  /** What {total} prints: pages in the file, pages that get a number, or the last number printed. */
  totalMode: TotalMode;
}

/** Value of {total} for the chosen TotalMode. */
export function pageNumberTotal(pageCount: number, o: Pick<PageNumberOptions, "fromPage" | "startAt" | "totalMode">): number {
  if (o.totalMode === "numbered") return pageCount - o.fromPage;
  if (o.totalMode === "last") return o.startAt + pageCount - o.fromPage - 1;
  return pageCount;
}

export type FormValue = string | boolean | string[];

/** Edit PDF: one page of the output. `src` is the 0-based source page, or null for an inserted blank page. Size is as displayed, in points. */
export interface EditPageSpec {
  src: number | null;
  width: number;
  height: number;
}

export type EditFont = "helvetica" | "times" | "courier";

export type EditLinkTarget = { type: "uri"; uri: string } | { type: "page"; page: number };

export type EditFieldType = "text" | "multiline" | "checkbox" | "dropdown" | "radio";

/**
 * One drawing operation. Coordinates are points on the page as displayed (rotation applied), origin top-left;
 * the worker maps them onto pages that carry a /Rotate attribute.
 */
export type EditOp =
  | { kind: "rect"; page: number; x: number; y: number; w: number; h: number; color: string }
  | {
      kind: "text";
      page: number;
      x: number;
      /** Baseline of the first line. */
      baseline: number;
      lineHeight: number;
      lines: string[];
      font: EditFont;
      bold: boolean;
      italic: boolean;
      size: number;
      color: string;
      underline: boolean;
    }
  | { kind: "image"; page: number; x: number; y: number; w: number; h: number; image: number }
  /** An SVG path in page coordinates. */
  | { kind: "path"; page: number; d: string; stroke?: string; fill?: string; width: number; opacity: number; multiply: boolean }
  | { kind: "link"; page: number; x: number; y: number; w: number; h: number; target: EditLinkTarget }
  | { kind: "field"; page: number; x: number; y: number; w: number; h: number; type: EditFieldType; name: string; options: string[]; value: string; checked: boolean };

export interface EditPayload {
  pages: EditPageSpec[];
  ops: EditOp[];
  images: Array<{ bytes: Uint8Array; format: "png" | "jpg" }>;
  /** Existing form fields the user changed, by fully qualified name. */
  form: Record<string, FormValue>;
  flattenForm: boolean;
}

/** A page replaced by a rendered image of itself, so text hidden under edits is gone for good. */
export interface RasterizedPage {
  index: number;
  jpg: Uint8Array;
}

/** Operations implemented by pdf.worker.ts. */
export type PdfApi = {
  info(data: ArrayBuffer): PdfInfo;
  merge(files: ArrayBuffer[]): Uint8Array;
  split(data: ArrayBuffer, groups: number[][]): Uint8Array[];
  organize(data: ArrayBuffer, pages: OrganizedPage[]): Uint8Array;
  images(pages: RasterPage[], title?: string): Uint8Array;
  pageNumbers(data: ArrayBuffer, options: PageNumberOptions): Uint8Array;
  sign(data: ArrayBuffer, png: Uint8Array, placements: DisplayRect[]): Uint8Array;
  /** Edit PDF: fills changed form fields, inserts/deletes pages, then draws every edit. */
  applyEdits(data: ArrayBuffer, payload: EditPayload): Uint8Array;
  /** Replaces the listed pages' content with an image, keeping their links and form fields. */
  rasterize(data: ArrayBuffer, pages: RasterizedPage[]): Uint8Array;
};
