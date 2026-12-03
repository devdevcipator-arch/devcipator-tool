"use client";

import { useEffect, useRef, useState } from "react";
import { Dancing_Script, Great_Vibes, Caveat, Sacramento } from "next/font/google";
import { ImageUp, X } from "lucide-react";
import { decodeImage, imageSize } from "@/lib/image/decode";
import { cn } from "@/lib/cn";
import { SignatureCanvas, trimCanvas } from "@/components/pdf/SignatureCanvas";
import { Button } from "@/components/ui/Button";
import { Segmented, TextInput, Toggle } from "@/components/ui/controls";

// Handwriting faces for typed signatures, self-hosted by next/font and only loaded with the editor.
const dancing = Dancing_Script({ subsets: ["latin"], display: "swap", preload: false });
const vibes = Great_Vibes({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const caveat = Caveat({ subsets: ["latin"], display: "swap", preload: false });
const sacramento = Sacramento({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const HANDS = [dancing, vibes, caveat, sacramento].map((f) => f.style.fontFamily);

const INKS = ["#111827", "#1d4ed8", "#b91c1c"];
const STORE = "devcipator-edit-pdf-signatures";
const MAX_SAVED = 6;

type Mode = "type" | "draw" | "upload";

/** Makes near-white pixels transparent (for photos and scans of a signature on paper). */
function knockOutWhite(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lightness = (d[i] + d[i + 1] + d[i + 2]) / 3;
    if (lightness > 200) d[i + 3] = Math.round(Math.max(0, (235 - lightness) / 35) * d[i + 3]);
  }
  ctx.putImageData(img, 0, 0);
}

async function typedSignature(name: string, family: string, color: string): Promise<HTMLCanvasElement | null> {
  const size = 110;
  await document.fonts.load(`${size}px ${family}`, name).catch(() => {});
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  ctx.font = `${size}px ${family}`;
  c.width = Math.ceil(ctx.measureText(name).width + size);
  c.height = Math.ceil(size * 1.8);
  ctx.font = `${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.fillText(name, size / 2, c.height / 2);
  return trimCanvas(c, 4);
}

function loadSaved(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) ?? "[]");
    return Array.isArray(v) ? v.filter((s) => typeof s === "string").slice(0, MAX_SAVED) : [];
  } catch {
    return [];
  }
}

/** Create, save and pick signatures. `onPlace` receives a trimmed, transparent PNG data URL. */
export function SignatureDialog({ open, onClose, onPlace }: { open: boolean; onClose: () => void; onPlace: (png: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<Mode>("type");
  const [name, setName] = useState("");
  const [hand, setHand] = useState(0);
  const [ink, setInk] = useState(INKS[0]);
  const [drawn, setDrawn] = useState<HTMLCanvasElement | null>(null);
  const [upload, setUpload] = useState<HTMLCanvasElement | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [removeWhite, setRemoveWhite] = useState(true);
  const [saved, setSaved] = useState<string[]>([]);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [pad, setPad] = useState(0);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setSaved(loadSaved());
      // A fresh, empty pad each time: an old drawing must never be placed without being visible.
      setDrawn(null);
      setPad((n) => n + 1);
      d.showModal();
      // Fetch the handwriting faces now, so the style previews show in them before a name is typed.
      void Promise.all(HANDS.map((f) => document.fonts.load(`32px ${f}`, "Your Name").catch(() => []))).then(() => setFontsReady(true));
    } else if (!open && d.open) d.close();
  }, [open]);

  function changeMode(m: Mode) {
    // The pad is rebuilt empty when it comes back, so forget what was drawn on it.
    if (m !== "draw") setDrawn(null);
    setMode(m);
  }

  useEffect(() => {
    if (!uploadFile) return;
    let cancelled = false;
    decodeImage(uploadFile)
      .then((img) => {
        if (cancelled) return;
        const { width, height } = imageSize(img);
        const scale = Math.min(1, 1600 / Math.max(width, height));
        const c = document.createElement("canvas");
        c.width = Math.round(width * scale);
        c.height = Math.round(height * scale);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        if ("close" in img) img.close();
        if (removeWhite) knockOutWhite(c);
        setUpload(trimCanvas(c) ?? c);
      })
      .catch(() => !cancelled && setUpload(null));
    return () => {
      cancelled = true;
    };
  }, [uploadFile, removeWhite]);

  function persist(list: string[]) {
    setSaved(list);
    try {
      localStorage.setItem(STORE, JSON.stringify(list));
    } catch {
      // Storage full or blocked: the signature is still placed, just not remembered.
    }
  }

  async function create() {
    setBusy(true);
    try {
      const canvas = mode === "type" ? await typedSignature(name.trim(), HANDS[hand], ink) : mode === "draw" ? drawn : upload;
      if (!canvas) return;
      const png = canvas.toDataURL("image/png");
      if (remember) persist([png, ...saved.filter((s) => s !== png)].slice(0, MAX_SAVED));
      onPlace(png);
    } finally {
      setBusy(false);
    }
  }

  const ready = mode === "type" ? name.trim().length > 0 : mode === "draw" ? !!drawn : !!upload;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(640px,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-0 text-fg shadow-pop backdrop:bg-black/50"
      aria-labelledby="sig-title"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <h2 id="sig-title" className="text-base font-semibold">
          Signature
        </h2>
        <button type="button" onClick={onClose} className="rounded-md p-1 text-fg-subtle hover:text-fg cursor-pointer" aria-label="Close">
          <X className="size-5" />
        </button>
      </div>

      <div className="flex max-h-[75vh] flex-col gap-5 overflow-y-auto p-5">
        {saved.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">Saved signatures</h3>
            <p className="-mt-1 text-xs text-fg-subtle">Kept in this browser only. Click one to place it.</p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {saved.map((s, i) => (
                <li key={i} className="group relative">
                  <button type="button" onClick={() => onPlace(s)} className="flex h-16 w-full items-center justify-center rounded-lg border border-border bg-white p-2 hover:border-primary cursor-pointer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s} alt={`Saved signature ${i + 1}`} className="max-h-full max-w-full" />
                  </button>
                  <button
                    type="button"
                    onClick={() => persist(saved.filter((_, j) => j !== i))}
                    aria-label={`Delete saved signature ${i + 1}`}
                    className="absolute -right-1.5 -top-1.5 rounded-full border border-border bg-surface p-0.5 text-fg-muted hover:text-danger cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">New signature</h3>
          <Segmented
            value={mode}
            onChange={changeMode}
            options={[
              { value: "type", label: "Type" },
              { value: "draw", label: "Draw" },
              { value: "upload", label: "Upload image" },
            ]}
          />

          {mode === "type" && (
            <>
              <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Type your name" aria-label="Your name" maxLength={60} />
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Handwriting style">
                {HANDS.map((family, i) => (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={hand === i}
                    onClick={() => setHand(i)}
                    className={cn("flex h-16 items-center justify-center overflow-hidden rounded-lg border bg-white px-3 text-3xl cursor-pointer", hand === i ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-border-strong")}
                    style={{ fontFamily: family, color: ink }}
                  >
                    <span className={cn("truncate", !fontsReady && "opacity-60")}>{name.trim() || "Your Name"}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2" role="radiogroup" aria-label="Ink colour">
                <span className="text-sm text-fg-muted">Ink</span>
                {INKS.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={ink === c} aria-label={`Ink ${c}`} onClick={() => setInk(c)} className="flex size-7 items-center justify-center rounded-full cursor-pointer">
                    <span className={cn("size-5 rounded-full ring-offset-2 ring-offset-surface", ink === c && "ring-2 ring-primary")} style={{ background: c }} />
                  </button>
                ))}
              </div>
            </>
          )}

          {mode === "draw" && <SignatureCanvas key={pad} onChange={setDrawn} />}

          {mode === "upload" && (
            <div className="flex flex-col gap-3">
              <label className="flex h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border-strong bg-white text-sm text-neutral-600 hover:border-primary">
                {upload ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={upload.toDataURL()} alt="Uploaded signature" className="max-h-24 max-w-[90%]" />
                ) : (
                  <>
                    <ImageUp className="size-6" aria-hidden />
                    Choose a photo or scan of your signature
                  </>
                )}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)} />
              </label>
              <Toggle label="Remove white background" checked={removeWhite} onChange={setRemoveWhite} />
            </div>
          )}

          <Toggle label="Save for next time" hint="Stored only in this browser." checked={remember} onChange={setRemember} />
        </section>
      </div>

      <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={create} disabled={!ready} loading={busy}>
          Place signature
        </Button>
      </div>
    </dialog>
  );
}
