"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
import { Download } from "lucide-react";
import { useProcessor } from "@/hooks/useProcessor";
import { pdfBlob, pdfWorker } from "@/lib/pdf/client";
import { canvasToBytes, closePdf, openPdf, PasswordRequiredError, renderPage } from "@/lib/pdf/pdfjs";
import type { FormValue, RasterizedPage } from "@/lib/pdf/api";
import { imageToEmbeddable } from "@/lib/image/decode";
import { downloadBlob, errorMessage, uid, withExtension } from "@/lib/files";
import { Panel, ToolLayout } from "@/components/tool/ToolLayout";
import { Notice, Toggle } from "@/components/ui/controls";
import { EditorContext, type EditorApi } from "./context";
import { extractRuns, type TextRun } from "./analyze";
import { DEFAULTS, clampToPage, type Defaults, type EditObject, type EditorState, type PageEntry, type Tool } from "./model";
import { buildPayload, coveredPages } from "./payload";
import { editRun, PageView } from "./PageView";
import { SignatureDialog } from "./SignatureDialog";
import { Toolbar, type FindState } from "./Toolbar";

const EMPTY: EditorState = { pages: [], objects: [] };
const HISTORY = 200;
/** Zoom steps as a percentage of actual size (96 px per inch). */
const STEPS = [50, 67, 75, 90, 100, 110, 125, 150, 175, 200, 250, 300];
const PX_PER_PT = 96 / 72;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Rewrites the page numbers of "page in this PDF" links; `map` returns null to clear a link's target. */
function renumberLinks(objects: EditObject[], map: (page: number) => number | null): EditObject[] {
  return objects.map((o) => {
    if (o.kind !== "link" || o.linkType !== "page") return o;
    const n = Number.parseInt(o.value, 10);
    if (!Number.isFinite(n)) return o;
    const next = map(n);
    const value = next == null ? "" : String(next);
    return value === o.value ? o : { ...o, value };
  });
}

export default function PdfEditor() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<ArrayBuffer | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [state, setState] = useState<EditorState>(EMPTY);
  const stateRef = useRef(state);
  const undoStack = useRef<EditorState[]>([]);
  const redoStack = useRef<EditorState[]>([]);
  const lastGroup = useRef<{ key: string; at: number } | null>(null);

  const [tool, setToolState] = useState<Tool>("select");
  const [defaults, setDefaultsState] = useState<Defaults>(DEFAULTS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingRef = useRef<string | null>(null);
  const [runs, setRunsState] = useState<Record<number, TextRun[]>>({});
  const canvases = useRef(new Map<string, HTMLCanvasElement>());
  const pageEls = useRef(new Map<string, HTMLElement>());

  const [formValues, setFormValues] = useState<Record<string, FormValue>>({});
  const [formInitial, setFormInitial] = useState<Record<string, FormValue>>({});
  const [history, setHistory] = useState({ undo: 0, redo: 0 });
  const syncHistory = useCallback(() => setHistory({ undo: undoStack.current.length, redo: redoStack.current.length }), []);
  const [fieldCount, setFieldCount] = useState(0);
  const [flattenForm, setFlattenForm] = useState(false);
  const [removeCovered, setRemoveCovered] = useState(false);

  const [zoomPercent, setZoomPercent] = useState<number | "fit">("fit");
  const [fitPercent, setFitPercent] = useState(100);
  const scroller = useRef<HTMLDivElement>(null);

  const [find, setFindState] = useState<FindState>({ open: false, query: "", replace: "", matchCase: false, count: 0 });
  const [sigOpen, setSigOpen] = useState(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const processor = useProcessor();

  // ---------- Loading ----------
  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    let opened: PDFDocumentProxy | null = null;
    (async () => {
      try {
        const buf = await file.arrayBuffer();
        const d = await openPdf(buf, undefined, { fontNames: true });
        opened = d;
        if (cancelled) return;
        const pages: PageEntry[] = [];
        for (let i = 0; i < d.numPages; i++) {
          const vp = (await d.getPage(i + 1)).getViewport({ scale: 1 });
          pages.push({ key: uid(), src: i, width: vp.width, height: vp.height });
        }
        let count = 0;
        try {
          const fields = await d.getFieldObjects();
          count = fields ? Object.keys(fields).length : 0;
        } catch {
          count = 0;
        }
        if (cancelled) return;
        stateRef.current = { pages, objects: [] };
        setState(stateRef.current);
        setData(buf);
        setDoc(d);
        setFieldCount(count);
      } catch (err) {
        if (cancelled) return;
        setLoadError(err instanceof PasswordRequiredError ? "This PDF is password-protected. Remove the password in your PDF reader first, then open it here." : `This file could not be opened as a PDF (${errorMessage(err)}).`);
      }
    })();
    return () => {
      cancelled = true;
      if (opened) closePdf(opened);
    };
  }, [file]);

  function clear() {
    setFile(null);
    setData(null);
    setDoc(null);
    setLoadError(null);
    stateRef.current = EMPTY;
    setState(EMPTY);
    undoStack.current = [];
    redoStack.current = [];
    setSelectedId(null);
    editingRef.current = null;
    setEditingId(null);
    setRunsState({});
    canvases.current.clear();
    setFormValues({});
    setFormInitial({});
    setHistory({ undo: 0, redo: 0 });
    setFieldCount(0);
    setFlattenForm(false);
    setRemoveCovered(false);
    setToolState("select");
    setFindState((f) => ({ ...f, open: false, query: "", replace: "", count: 0 }));
  }

  // ---------- History ----------
  const commit = useCallback((fn: (s: EditorState) => EditorState, group?: string) => {
    const prev = stateRef.current;
    const next = fn(prev);
    if (next === prev) return;
    const now = Date.now();
    const last = lastGroup.current;
    const merge = group && last?.key === group && (group.startsWith("drag:") || now - last.at < 1200);
    if (!merge) {
      undoStack.current.push(prev);
      if (undoStack.current.length > HISTORY) undoStack.current.shift();
      redoStack.current = [];
    }
    lastGroup.current = group ? { key: group, at: now } : null;
    stateRef.current = next;
    setState(next);
    syncHistory();
  }, [syncHistory]);

  const replaceState = useCallback((fn: (s: EditorState) => EditorState) => {
    stateRef.current = fn(stateRef.current);
    setState(stateRef.current);
  }, []);

  const travel = useCallback((from: React.RefObject<EditorState[]>, to: React.RefObject<EditorState[]>) => {
    const target = from.current.pop();
    if (!target) return;
    to.current.push(stateRef.current);
    lastGroup.current = null;
    stateRef.current = target;
    setState(target);
    syncHistory();
    editingRef.current = null;
    setEditingId(null);
    setSelectedId((id) => (id && target.objects.some((o) => o.id === id) ? id : null));
  }, [syncHistory]);
  const undo = useCallback(() => travel(undoStack, redoStack), [travel]);
  const redo = useCallback(() => travel(redoStack, undoStack), [travel]);

  // ---------- Object actions ----------
  const setEditing = useCallback(
    (id: string | null, onlyIf?: string) => {
      const cur = editingRef.current;
      if (onlyIf !== undefined && cur !== onlyIf) return;
      // Leaving an empty new text box removes it.
      const left = cur && cur !== id ? stateRef.current.objects.find((o) => o.id === cur) : null;
      if (left?.kind === "text" && !left.text.trim() && !left.cover) replaceState((s) => ({ ...s, objects: s.objects.filter((o) => o.id !== left.id) }));
      editingRef.current = id;
      setEditingId(id);
    },
    [replaceState],
  );

  /** Keeps an object inside its page so nothing gets clipped at the edges. */
  const fit = useCallback((s: EditorState, o: EditObject) => {
    const page = s.pages.find((p) => p.key === o.page);
    return page ? clampToPage(o, page.width, page.height) : o;
  }, []);
  const add = useCallback(
    (o: EditObject, opts?: { edit?: boolean; select?: boolean }) => {
      commit((s) => ({ ...s, objects: [...s.objects, fit(s, o)] }));
      if (opts?.select !== false) setSelectedId(o.id);
      if (opts?.edit) setEditing(o.id);
    },
    [commit, setEditing, fit],
  );
  const update = useCallback(
    (id: string, fn: (o: EditObject) => EditObject, group?: string) => commit((s) => ({ ...s, objects: s.objects.map((o) => (o.id === id ? fit(s, fn(o)) : o)) }), group),
    [commit, fit],
  );
  const remove = useCallback(
    (id: string) => {
      commit((s) => ({ ...s, objects: s.objects.filter((o) => o.id !== id) }));
      setSelectedId((cur) => (cur === id ? null : cur));
      if (editingRef.current === id) {
        editingRef.current = null;
        setEditingId(null);
      }
    },
    [commit],
  );
  const discard = useCallback((id: string) => replaceState((s) => ({ ...s, objects: s.objects.filter((o) => o.id !== id) })), [replaceState]);

  const insertPage = useCallback(
    (after: number) =>
      commit((s) => {
        const ref = s.pages[after];
        const pages = [...s.pages];
        pages.splice(after + 1, 0, { key: uid(), src: null, width: ref.width, height: ref.height });
        // Page links keep pointing at the same page: numbers after the new one move up.
        return { pages, objects: renumberLinks(s.objects, (n) => (n > after + 1 ? n + 1 : n)) };
      }),
    [commit],
  );
  const deletePage = useCallback(
    (index: number) =>
      commit((s) => {
        if (s.pages.length <= 1) return s;
        const key = s.pages[index].key;
        const deleted = index + 1;
        // Links to the deleted page lose their target (shown as "Set the link"); later pages move down.
        const objects = renumberLinks(
          s.objects.filter((o) => o.page !== key),
          (n) => (n === deleted ? null : n > deleted ? n - 1 : n),
        );
        return { pages: s.pages.filter((_, i) => i !== index), objects };
      }),
    [commit],
  );

  const setRuns = useCallback((src: number, r: TextRun[]) => setRunsState((all) => (all[src] ? all : { ...all, [src]: r })), []);
  const registerCanvas = useCallback((key: string, c: HTMLCanvasElement | null) => {
    if (c) canvases.current.set(key, c);
    else canvases.current.delete(key);
  }, []);
  const registerPageElement = useCallback((key: string, el: HTMLElement | null) => {
    if (el) pageEls.current.set(key, el);
    else pageEls.current.delete(key);
  }, []);
  const registerFormValue = useCallback((name: string, value: FormValue) => {
    setFormInitial((init) => (name in init ? init : { ...init, [name]: value }));
    setFormValues((v) => (name in v ? v : { ...v, [name]: value }));
  }, []);
  const canvasFor = useCallback((key: string) => canvases.current.get(key) ?? null, []);
  const setFormValue = useCallback((name: string, value: FormValue) => setFormValues((v) => ({ ...v, [name]: value })), []);

  const setTool = useCallback(
    (t: Tool) => {
      setToolState(t);
      setEditing(null);
    },
    [setEditing],
  );

  // ---------- Zoom ----------
  const maxPageWidth = useMemo(() => Math.max(1, ...state.pages.map((p) => p.width)), [state.pages]);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const fit = ((e.contentRect.width - 8) / maxPageWidth / PX_PER_PT) * 100;
      setFitPercent(Math.max(25, Math.min(200, Math.floor(fit))));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxPageWidth, doc]);
  const percent = zoomPercent === "fit" ? fitPercent : zoomPercent;
  const zoom = (percent / 100) * PX_PER_PT;
  function onZoom(dir: -1 | 0 | 1) {
    if (dir === 0) return setZoomPercent("fit");
    const next = dir > 0 ? STEPS.find((s) => s > percent) : [...STEPS].reverse().find((s) => s < percent);
    if (next) setZoomPercent(next);
  }

  // ---------- Find & replace ----------
  const hiddenRuns = useMemo(() => new Set(state.objects.flatMap((o) => (o.kind === "text" && o.runId ? [o.runId] : []))), [state.objects]);
  const matcher = useMemo(() => (find.open && find.query ? new RegExp(escapeRe(find.query), find.matchCase ? "g" : "gi") : null), [find.open, find.query, find.matchCase]);
  const livePages = useMemo(() => new Set(state.pages.flatMap((p) => (p.src == null ? [] : [p.src]))), [state.pages]);
  const hits = useMemo(() => {
    const out = new Set<string>();
    if (!matcher) return out;
    for (const [src, list] of Object.entries(runs)) {
      if (!livePages.has(Number(src))) continue;
      for (const r of list) if (!hiddenRuns.has(r.id) && r.text.search(matcher) >= 0) out.add(r.id);
    }
    return out;
  }, [matcher, runs, hiddenRuns, livePages]);
  const editedHits = useMemo(() => (matcher ? state.objects.filter((o) => o.kind === "text" && o.text.search(matcher) >= 0).length : 0), [matcher, state.objects]);
  const matchCount = hits.size + editedHits;
  const setFind = useCallback((f: Partial<FindState>) => setFindState((cur) => ({ ...cur, ...f })), []);

  // Searching needs the text of every page, not only the ones rendered so far.
  useEffect(() => {
    if (!doc || !matcher) return;
    let cancelled = false;
    (async () => {
      for (let i = 0; i < doc.numPages && !cancelled; i++) {
        if (runs[i]) continue;
        try {
          const page = await doc.getPage(i + 1);
          await page.getOperatorList(); // loads the fonts, so bold/italic can be detected
          const r = await extractRuns(page, i);
          if (!cancelled) setRuns(i, r);
        } catch {
          // Unreadable page: just not searchable.
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc, matcher, runs, setRuns]);

  async function replaceAll() {
    if (!matcher || !doc) return;
    const s = stateRef.current;
    const repl = find.replace;
    const created: EditObject[] = [];
    for (const page of s.pages) {
      if (page.src == null) continue;
      const list = (runs[page.src] ?? []).filter((r) => hits.has(r.id));
      if (!list.length) continue;
      // Colours come from the rendered page; pages off screen get a temporary render.
      let canvas = canvases.current.get(page.key) ?? null;
      if (!canvas) canvas = await renderPage(await doc.getPage(page.src + 1), { scale: 2 }).catch(() => null);
      for (const r of list) {
        const obj = editRun(r, page, canvas);
        created.push({ ...obj, text: r.text.replace(matcher, repl) });
      }
    }
    commit((st) => ({
      ...st,
      objects: [...st.objects.map((o) => (o.kind === "text" && o.text.search(matcher) >= 0 ? { ...o, text: o.text.replace(matcher, repl) } : o)), ...created],
    }));
  }

  // ---------- Current page (where images and signatures go) ----------
  function placementTarget(): { page: PageEntry; cx: number; cy: number } | null {
    const pages = stateRef.current.pages;
    const mid = window.innerHeight / 2;
    let best: PageEntry | null = null;
    let bestDist = Infinity;
    let rect: DOMRect | null = null;
    for (const p of pages) {
      const el = pageEls.current.get(p.key);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const dist = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (dist < bestDist) {
        bestDist = dist;
        best = p;
        rect = r;
      }
    }
    if (!best || !rect) return pages[0] ? { page: pages[0], cx: pages[0].width / 2, cy: pages[0].height / 2 } : null;
    const visTop = Math.max(rect.top, 120);
    const visBottom = Math.min(rect.bottom, window.innerHeight);
    const cy = Math.max(0, Math.min(best.height, ((visTop + visBottom) / 2 - rect.top) / zoom));
    return { page: best, cx: best.width / 2, cy };
  }

  async function placeImage(blob: Blob, opts: { maxWidth: number }) {
    const target = placementTarget();
    if (!target) return;
    const img = await imageToEmbeddable(blob);
    const ratio = img.width / img.height;
    let w = Math.min(opts.maxWidth, target.page.width * 0.6, img.width * 0.75);
    let h = w / ratio;
    if (h > target.page.height * 0.6) {
      h = target.page.height * 0.6;
      w = h * ratio;
    }
    const url = URL.createObjectURL(new Blob([img.bytes as BlobPart], { type: img.format === "png" ? "image/png" : "image/jpeg" }));
    const x = Math.max(0, target.cx - w / 2);
    const y = Math.max(0, Math.min(target.page.height - h, target.cy - h / 2));
    setToolState("select");
    add({ id: uid(), kind: "image", page: target.page.key, x, y, w, h, url, bytes: img.bytes, format: img.format });
  }

  // ---------- Keyboard ----------
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement;
      const typing = el.closest("input, textarea, select, [contenteditable=true]") || el.tagName === "DIALOG";
      const mod = e.ctrlKey || e.metaKey;
      if (typing) return;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        remove(selectedId);
      } else if (e.key === "Escape") {
        // First Esc lets go of the selection (keeping the tool and its options), the next one returns to Select.
        if (selectedId) setSelectedId(null);
        else setToolState("select");
      } else if (selectedId && e.key.startsWith("Arrow")) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const [dx, dy] = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key] ?? [0, 0];
        update(selectedId, (o) => (o.kind === "mark" ? { ...o, rects: o.rects.map((r) => ({ ...r, x: r.x + dx, y: r.y + dy })) } : o.kind === "ink" ? { ...o, points: o.points.map((v, i) => v + (i % 2 ? dy : dx)) } : { ...o, x: o.x + dx, y: o.y + dy }), `nudge:${selectedId}`);
      }
    }
    if (!doc) return;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doc, selectedId, undo, redo, remove, update]);

  // ---------- Export ----------
  const changedForm = useMemo(() => Object.fromEntries(Object.entries(formValues).filter(([k, v]) => !same(v, formInitial[k]))), [formValues, formInitial]);
  const pagesChanged = !!doc && (state.pages.length !== doc.numPages || state.pages.some((p, i) => p.src !== i));
  const changeCount = state.objects.length + Object.keys(changedForm).length;
  const hasChanges = changeCount > 0 || pagesChanged || flattenForm;
  const covered = coveredPages(state);
  // getFieldObjects() misses some forms, so also count the fields found on the pages shown so far.
  const formFields = Math.max(fieldCount, Object.keys(formInitial).length);

  async function exportPdf() {
    if (!file || !data) return;
    setEditing(null);
    await processor.run(async ({ report, signal }) => {
      const s = stateRef.current;
      const payload = buildPayload(s, changedForm, flattenForm);
      const copy = data.slice(0);
      let bytes = await pdfWorker().call("applyEdits", [copy, payload], { onProgress: report, signal, transfer: [copy] });
      const lock = removeCovered ? coveredPages(s) : [];
      if (lock.length) {
        const out = await openPdf(bytes);
        try {
          const pages: RasterizedPage[] = [];
          for (const [n, index] of lock.entries()) {
            report(n / lock.length, `Rendering page ${index + 1}`);
            const page = await out.getPage(index + 1);
            const vp = page.getViewport({ scale: 1 });
            const canvas = await renderPage(page, { scale: Math.min(200 / 72, 3200 / Math.max(vp.width, vp.height)), noAnnotations: true });
            pages.push({ index, jpg: await canvasToBytes(canvas, "image/jpeg", 0.9) });
            canvas.width = 0;
          }
          const buf = bytes.slice().buffer as ArrayBuffer;
          bytes = await pdfWorker().call("rasterize", [buf, pages], { onProgress: report, signal, transfer: [buf] });
        } finally {
          closePdf(out);
        }
      }
      const name = withExtension(file.name, "pdf", "-edited");
      const blob = pdfBlob(bytes);
      void downloadBlob(blob, name);
      const parts = [state.objects.length && `${state.objects.length} edit${state.objects.length === 1 ? "" : "s"}`, Object.keys(changedForm).length && `${Object.keys(changedForm).length} form field${Object.keys(changedForm).length === 1 ? "" : "s"}`].filter(Boolean);
      return [{ name, blob, note: parts.join(", ") || "Updated" }];
    });
  }

  const api = useMemo<EditorApi | null>(
    () =>
      doc
        ? {
      doc,
      state,
      tool,
      setTool,
      defaults,
      setDefaults: setDefaultsState,
      zoom,
      selectedId,
      select: setSelectedId,
      editingId,
      setEditing,
      add,
      update,
      remove,
      discard,
      runs,
      setRuns,
      hiddenRuns,
      hits,
      registerCanvas,
      canvasFor,
      formValues,
      registerFormValue,
      setFormValue,
      insertPage,
      deletePage,
      registerPageElement,
          }
        : null,
    [doc, state, tool, setTool, defaults, setDefaultsState, zoom, selectedId, setSelectedId, editingId, setEditing, add, update, remove, discard, runs, setRuns, hiddenRuns, hits, registerCanvas, canvasFor, formValues, registerFormValue, setFormValue, insertPage, deletePage, registerPageElement],
  );

  return (
    <ToolLayout
      slug="edit-pdf"
      fileCount={file ? 1 : 0}
      onFiles={(f) => {
        clear();
        setFile(f[0]);
      }}
      onReset={clear}
      processor={processor}
      dropLabel="Drop a PDF to edit"
      action={{
        label: "Download Edited PDF",
        icon: <Download className="size-5" />,
        disabled: !doc || !hasChanges,
        hint: "Make a change first: edit text, add something, or fill in a field.",
        onClick: exportPdf,
      }}
      options={
        <>
          <p className="text-sm text-fg-muted">
            {state.pages.length} page{state.pages.length === 1 ? "" : "s"} · {changeCount} change{changeCount === 1 ? "" : "s"}
            {pagesChanged && " · pages added or removed"}
          </p>
          {formFields > 0 && <Toggle label="Flatten form fields" hint={`Locks the PDF's ${formFields} form field${formFields === 1 ? "" : "s"} into the page so the values can't be changed.`} checked={flattenForm} onChange={setFlattenForm} />}
          <Toggle
            label="Permanently remove covered text"
            hint={
              covered.length
                ? `Edits and whiteout only cover the old content. This saves the ${covered.length} affected page${covered.length === 1 ? "" : "s"} as an image so it can't be copied or recovered (that page's text is no longer selectable).`
                : "Only applies to pages where you edit existing text or use whiteout."
            }
            checked={removeCovered}
            onChange={setRemoveCovered}
          />
          <details className="text-xs text-fg-muted">
            <summary className="cursor-pointer font-medium text-fg">Shortcuts and tips</summary>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-4">
              <li>Ctrl+Z undo, Ctrl+Y redo</li>
              <li>Delete removes the selected item; arrow keys nudge it (Shift for 10 pt)</li>
              <li>Esc returns to the Select tool</li>
              <li>Double-click added text to retype it</li>
              <li>Text is saved in Helvetica, Times or Courier, so characters outside Western European languages can&apos;t be typed</li>
            </ul>
          </details>
        </>
      }
    >
      {loadError ? (
        <Notice tone="danger">{loadError}</Notice>
      ) : !doc ? (
        <Panel title="Opening the PDF…">
          <div className="h-96" />
        </Panel>
      ) : (
        <EditorContext.Provider value={api}>
          <div className="flex flex-col gap-3">
            <Toolbar
              onImage={() => imageInput.current?.click()}
              onSign={() => setSigOpen(true)}
              undo={undo}
              redo={redo}
              canUndo={history.undo > 0}
              canRedo={history.redo > 0}
              zoomPercent={percent}
              onZoom={onZoom}
              find={{ ...find, count: matchCount }}
              setFind={setFind}
              onReplaceAll={replaceAll}
            />
            <div ref={scroller} className="overflow-x-auto rounded-2xl border border-border bg-surface-2 py-4">
              <div className="flex w-max min-w-full flex-col items-center gap-6 px-1">
                {state.pages.map((p, i) => (
                  <PageView key={p.key} entry={p} index={i} total={state.pages.length} />
                ))}
              </div>
            </div>
          </div>
          <input
            ref={imageInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/svg+xml"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void placeImage(f, { maxWidth: 240 });
            }}
          />
          <SignatureDialog
            open={sigOpen}
            onClose={() => setSigOpen(false)}
            onPlace={async (png) => {
              setSigOpen(false);
              const blob = await (await fetch(png)).blob();
              await placeImage(blob, { maxWidth: 160 });
            }}
          />
        </EditorContext.Provider>
      )}
    </ToolLayout>
  );
}
