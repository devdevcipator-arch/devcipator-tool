"use client";

import { createContext, useContext } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { FormValue } from "@/lib/pdf/api";
import type { TextRun } from "./analyze";
import type { Defaults, EditObject, EditorState, Tool } from "./model";

export interface EditorApi {
  doc: PDFDocumentProxy;
  state: EditorState;
  tool: Tool;
  setTool: (t: Tool) => void;
  defaults: Defaults;
  setDefaults: (fn: (d: Defaults) => Defaults) => void;
  /** CSS pixels per PDF point. */
  zoom: number;
  selectedId: string | null;
  select: (id: string | null) => void;
  editingId: string | null;
  /** With `onlyIf`, stops editing only if that object is the one being edited. */
  setEditing: (id: string | null, onlyIf?: string) => void;

  add: (o: EditObject, opts?: { edit?: boolean; select?: boolean }) => void;
  /** Changes with the same `group` (a drag, a typing burst) undo as one step. */
  update: (id: string, fn: (o: EditObject) => EditObject, group?: string) => void;
  remove: (id: string) => void;
  /** Removes an object without an undo step (an empty text box the user left). */
  discard: (id: string) => void;

  /** Original text of each source page, once read. */
  runs: Record<number, TextRun[]>;
  setRuns: (src: number, runs: TextRun[]) => void;
  /** Runs already replaced by an edit. */
  hiddenRuns: Set<string>;
  /** Runs matching the Find box. */
  hits: Set<string>;
  registerCanvas: (pageKey: string, canvas: HTMLCanvasElement | null) => void;
  canvasFor: (pageKey: string) => HTMLCanvasElement | null;

  formValues: Record<string, FormValue>;
  registerFormValue: (name: string, value: FormValue) => void;
  setFormValue: (name: string, value: FormValue) => void;

  insertPage: (after: number) => void;
  deletePage: (index: number) => void;
  registerPageElement: (key: string, el: HTMLElement | null) => void;
}

export const EditorContext = createContext<EditorApi | null>(null);

export function useEditor(): EditorApi {
  const api = useContext(EditorContext);
  if (!api) throw new Error("useEditor must be used inside the PDF editor");
  return api;
}
