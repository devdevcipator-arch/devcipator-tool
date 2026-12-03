import type { LucideIcon } from "lucide-react";
import {
  AudioLines,
  Barcode,
  CaseSensitive,
  Combine,
  Crop,
  FileImage,
  FlipHorizontal,
  Gauge,
  Hash,
  ImageDown,
  Images,
  LayoutGrid,
  Laugh,
  ListMusic,
  Pipette,
  QrCode,
  RefreshCw,
  ArrowRightLeft,
  Rewind,
  RotateCw,
  Scaling,
  Scissors,
  Shrink,
  FileDown,
  FilePenLine,
  Signature,
  Stamp,
  TextCursorInput,
  Volume2,
} from "lucide-react";

export type ToolCategory = "document" | "image" | "audio" | "utility";
export type ToolBadge = "Popular" | "New" | "Batch" | "Live";

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolConfig {
  slug: string;
  /** Page H1 and card title; leads with the tool's main search phrase. */
  title: string;
  /** Longer H1 for the tool page when the card title is too short to carry the main search phrase. */
  heading?: string;
  category: ToolCategory;
  icon: LucideIcon;
  badges: ToolBadge[];
  /** One-liner shown on cards. */
  description: string;
  /** Intro paragraph under the H1. Mentions that files stay on the device. */
  intro: string;
  /** <title> without the site name, which the root layout's template appends. At most 40 characters. */
  seoTitle: string;
  /** Meta and Open Graph description, 140–160 characters. */
  metaDescription: string;
  /** MIME types and/or extensions accepted by the dropzone. Empty for text-only tools. */
  accept: string[];
  /** Human readable list of accepted formats. */
  acceptLabel: string;
  maxSizeMB: number;
  multiple: boolean;
  /** Phrases people search for; also feeds the on-site search. */
  keywords: string[];
  steps: string[];
  features: string[];
  /** Tool-specific questions; the shared privacy and pricing ones are added by `toolFaqs`. */
  faqs: ToolFaq[];
  /** Listed first under "Related tools"; may point to other categories. */
  related: string[];
  /** Heading of the how-to steps and name of the HowTo schema; defaults to “How to use {title}”. */
  howToTitle?: string;
  /** Set on conversion pages (see CONVERSIONS): the tool whose workspace they reuse. */
  variantOf?: string;
  /** Output format a conversion page starts on. */
  convertTo?: "image/jpeg" | "image/png" | "image/webp";
  /** Source and target format names on a conversion page, e.g. ["PNG", "JPG"]; each gets a "What is …?" section. */
  formats?: [string, string];
  /** Target size in KB a "compress image to …" page starts on. */
  targetKb?: number;
}

export interface CategoryConfig {
  id: ToolCategory;
  label: string;
  /** Section heading, e.g. "PDF tools" ("Utility tools", not "Utilities tools"). */
  title: string;
  tagline: string;
  /** <title> without the site name. At most 40 characters. */
  seoTitle: string;
  /** 140–160 characters. */
  metaDescription: string;
  /** schema.org applicationCategory for the category's tools. */
  applicationCategory: string;
  aboutTitle: string;
  /** 150–250 words of copy shown under the tool grid. */
  about: string[];
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "document",
    label: "PDF",
    title: "PDF tools",
    tagline: "Edit, merge, compress, split, sign and convert PDFs.",
    seoTitle: "Free PDF Tools – Merge, Compress, Sign",
    metaDescription: "Free online PDF tools to edit, fill, merge, compress, split, sign and organize PDFs, or convert them to and from images. No upload: files stay on your device.",
    applicationCategory: "BusinessApplication",
    aboutTitle: "Edit PDFs without uploading them",
    about: [
      "Most online PDF tools send your document to a server, process it there and send it back. These don't. Merging, splitting, signing and converting all happen inside your browser using pdf-lib and Mozilla's PDF.js, so contracts, invoices and ID scans never leave your device. There is no account to create and no watermark on the result.",
      "Use Merge PDF to combine several files into one, Compress PDF to shrink a file for email, and Split PDF or Organize PDF to pull out, reorder or delete pages. Rotate PDF fixes sideways scans, Add Page Numbers stamps “Page 1 of 10” style numbers, and Sign PDF lets you draw or upload a signature and place it on any page. Edit PDF fills in PDF forms with a live preview, or builds a new document from a template with per-letter fonts and colours.",
      "To move between formats, Images to PDF turns JPG and PNG photos into a paginated document, and PDF to Images exports pages as PNG or JPG at up to 300 DPI. Page operations copy the original content rather than re-rendering it, so text stays sharp and searchable.",
    ],
  },
  {
    id: "image",
    label: "Image",
    title: "Image tools",
    tagline: "Compress, resize, crop, convert and edit images.",
    seoTitle: "Free Image Tools – Compress & Resize",
    metaDescription: "Compress, resize, crop, convert, rotate and watermark images online for free, or make a meme. JPG, PNG and WebP are processed on your device, never uploaded.",
    applicationCategory: "MultimediaApplication",
    aboutTitle: "Edit images privately in your browser",
    about: [
      "Photos often show more than you mean to share: faces, documents, the inside of your home. These image tools work on your device using the browser's Canvas API and background Web Workers, so nothing is uploaded and large batches don't freeze the page.",
      "Compress Image shrinks JPG, PNG and WebP files to a target size with a before-and-after slider, which is handy for email attachments and upload forms with a size limit. Resize Image sets exact pixel dimensions or a percentage, Crop Image trims to presets like 1:1 or 16:9, and Rotate & Flip Image fixes sideways or mirrored shots.",
      "Image Converter switches between JPG, PNG, WebP and BMP, a whole batch at a time. Watermark Image adds a text or logo watermark to protect your work, and Meme Generator puts classic bold captions on any picture. Everything is free, with no sign-up and no branding of ours added to your images.",
    ],
  },
  {
    id: "audio",
    label: "Audio",
    title: "Audio tools",
    tagline: "Cut, join, speed up, boost and reverse audio.",
    seoTitle: "Free Audio Tools – Cut, Join & Boost MP3",
    metaDescription: "Cut, join, speed up, slow down, reverse and boost MP3, WAV and other audio files for free. Audio is processed in your browser and never uploaded anywhere.",
    applicationCategory: "MultimediaApplication",
    aboutTitle: "Edit audio without installing anything",
    about: [
      "These audio tools decode your file with the browser's Web Audio API, edit it on your device and encode the result as MP3 or WAV. There's no software to install and no upload queue, and recordings such as voice memos, interviews or lectures stay private.",
      "Audio Cutter trims a song or recording on a visual waveform with fade in and fade out, which also makes it a quick ringtone maker. Audio Joiner combines several tracks into one with an optional gap or crossfade, even when they use different formats or sample rates.",
      "Audio Speed Changer speeds up or slows down audio between 0.5x and 2x, with pitch lock so voices keep their natural tone. Volume Booster makes quiet recordings louder with a limiter that prevents clipping, or normalizes the peak level. Reverse Audio plays any file backwards for sound design and effects. All five tools are free, need no sign-up and add no watermark or jingle to your audio.",
    ],
  },
  {
    id: "utility",
    label: "Utilities",
    title: "Utility tools",
    tagline: "QR codes, barcodes, text and colour tools.",
    seoTitle: "Free QR, Barcode & Text Tools Online",
    metaDescription: "Free QR code generator and scanner, barcode maker, word counter, case converter and colour picker. Everything runs in your browser, with no sign-up needed.",
    applicationCategory: "UtilitiesApplication",
    aboutTitle: "Everyday tools that respect your privacy",
    about: [
      "Small jobs deserve fast tools. These utilities open instantly, need no account and handle everything in your browser, so the links, Wi-Fi passwords and text you enter are never sent to a server.",
      "The QR Code Generator creates codes for links, plain text, Wi-Fi networks, email and phone numbers, with custom colours and PNG or SVG download. The codes contain your data directly, so they never expire, and the same tool can scan a QR code from a screenshot or photo. The Barcode Generator makes Code128, EAN-13, UPC-A and other retail and shipping barcodes ready to print.",
      "For writing, the Word & Character Counter tracks words, characters, sentences and reading time as you type, and the Case Converter switches text between UPPERCASE, Title Case, camelCase, snake_case and more. The Color Picker from Image finds the exact HEX, RGB or HSL value of any pixel and builds a palette from your picture.",
    ],
  },
];

const PDF = ["application/pdf", ".pdf"];
const IMAGES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp", "image/avif", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif"];
const AUDIO = ["audio/*", ".mp3", ".wav", ".ogg", ".oga", ".flac", ".aac", ".m4a", ".opus", ".webm"];
/** iPhone photos, decoded by lib/image/heic.ts (Image Converter, File Compressor and Compress Image). */
const HEIC = ["image/heic", "image/heif", ".heic", ".heif"];
const IMAGE_LABEL = "JPG, PNG, WebP, GIF, BMP, AVIF";
const AUDIO_LABEL = "MP3, WAV, OGG, FLAC, AAC, M4A";

export const TOOLS: ToolConfig[] = [
  // ───────────────────────────── PDF ─────────────────────────────
  {
    slug: "file-compressor",
    title: "File Compressor",
    heading: "File Compressor: Compress PDF & Images to 100 KB",
    category: "document",
    icon: FileDown,
    badges: ["Popular", "New"],
    description: "Compress PDFs and photos to 100 KB or any size.",
    intro: "Make any PDF, photo or scan small enough to upload. Pick a target such as 100 KB or 200 KB and every file is compressed to fit, from several MB down to a few KB. Files already under the limit are left as they are, and nothing is uploaded.",
    seoTitle: "File Compressor – PDF & Images to 100KB",
    metaDescription: "Compress PDF, JPG, PNG and HEIC files to 100 KB, 200 KB or any size in KB for forms and email. Free, batch, and your files never leave your device.",
    accept: [...PDF, ...IMAGES, ...HEIC],
    acceptLabel: "PDF, JPG, PNG, WebP, HEIC",
    maxSizeMB: 200,
    multiple: true,
    keywords: ["file compressor", "compress file", "compress file to 100kb", "reduce file size", "compress pdf to 100kb", "compress pdf to 200kb", "compress file online", "compress documents for upload", "file size reducer", "compress file in kb"],
    steps: ["Add PDFs and photos, together or one at a time.", "Pick a target size such as 100 KB, or type any size in KB.", "Compress, then download each file or all of them as a ZIP."],
    features: ["PDF, JPG, PNG, WebP and iPhone HEIC in one place", "Target sizes from 20 KB to 1 MB, or any size in KB", "Files already under the target are kept unchanged", "Batch compression with ZIP download"],
    faqs: [
      { q: "How do I compress a file to 100 KB?", a: "Add the file, keep 100 KB selected and press Compress. Each file is made smaller than 100 KB and the result shows the size before and after." },
      { q: "Which files can I compress?", a: "PDFs and images: JPG, PNG, WebP and iPhone HEIC photos. For a Word or Excel document, save it as PDF first (File › Save as › PDF), then compress the PDF." },
      { q: "What is the most common size limit?", a: "100 KB is the most common limit on job portals and online application forms. Passport-size photos are often limited to 50 KB and signatures to 20 KB; email attachments usually allow a few MB." },
      { q: "How small can a PDF get?", a: "A one- or two-page scan usually fits under 100 KB. Long documents need more space per page to stay readable, so the tool tells you if a file could not reach the target and gives you the smallest readable version." },
      { q: "Will the compressed PDF still be readable?", a: "Yes. The tool starts at high quality and lowers the resolution only as far as needed to fit. Pages are saved as images, so their text can't be selected afterwards." },
    ],
    related: ["compress-pdf", "compress-image", "images-to-pdf", "split-pdf"],
  },
  {
    slug: "merge-pdf",
    title: "Merge PDF",
    category: "document",
    icon: Combine,
    badges: ["Popular", "Batch"],
    description: "Combine multiple PDFs into a single file in any order.",
    intro: "Combine PDF files into one document in seconds. Drag them into the order you want, and every page keeps its original quality. Merging happens in your browser, so your PDFs are never uploaded.",
    seoTitle: "Merge PDF Files Online Free – No Upload",
    metaDescription: "Combine multiple PDF files into one in seconds. Drag to reorder and merge for free, with no sign-up and no watermark. Your PDFs never leave your device.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 200,
    multiple: true,
    keywords: ["merge pdf", "merge pdf free", "combine pdf files", "combine pdf", "join pdf files", "pdf merger", "combine multiple pdfs into one", "merge pdf without uploading"],
    steps: ["Add two or more PDFs.", "Drag the files into the order you want.", "Merge and download the combined PDF."],
    features: ["Unlimited number of files", "Drag-and-drop ordering", "Lossless: pages are copied, not re-rendered", "Live page count per file"],
    faqs: [
      { q: "How do I combine multiple PDF files into one?", a: "Add your PDFs, drag them into the order you want, then press Merge. The combined file downloads straight away, with every page copied exactly as it was." },
      { q: "Is there a limit on how many PDFs I can merge?", a: "There is no set number of files. Each PDF can be up to 200 MB; beyond that, the limit is your device's memory, since the merge runs in your browser." },
      { q: "Can I merge password-protected PDFs?", a: "No. Encrypted PDFs are flagged in the list; remove the password in your PDF reader first." },
      { q: "Can I merge PDF and JPG files together?", a: "Turn the images into a PDF with Images to PDF first, then merge that file with your other PDFs here." },
      { q: "How do I reduce the size of a merged PDF?", a: "Merging keeps every page at full quality, so the result is about the size of all files added together. If it is too big to send, run it through Compress PDF." },
      { q: "Can I merge PDFs on a phone or Mac?", a: "Yes. Merge PDF works in any modern browser on Windows, Mac, Linux, Android and iPhone, with nothing to install." },
    ],
    related: ["split-pdf", "organize-pdf", "images-to-pdf"],
  },
  {
    slug: "compress-pdf",
    title: "Compress PDF",
    category: "document",
    icon: Shrink,
    badges: ["New"],
    description: "Reduce PDF file size for email and upload limits.",
    intro: "Make a PDF smaller so it fits email attachments and upload forms. Choose strong, balanced or light compression and see the new size straight away. The PDF is compressed on your device and never uploaded.",
    seoTitle: "Compress PDF – Reduce PDF Size Free",
    metaDescription: "Reduce PDF file size online for free. Pick strong, balanced or light compression and see the size saved. No sign-up, and your PDF never leaves your device.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 200,
    multiple: false,
    keywords: ["compress pdf", "reduce pdf size", "compress pdf free", "make pdf smaller", "pdf compressor", "shrink pdf", "compress pdf for email", "compress pdf without uploading"],
    steps: ["Drop the PDF you want to make smaller.", "Choose strong, balanced or light compression.", "Compress and download the smaller PDF."],
    features: ["Three compression levels", "Shows original and new file size", "Works best on scans and image-heavy PDFs", "No upload: runs on your device"],
    faqs: [
      { q: "How does Compress PDF make the file smaller?", a: "Each page is redrawn as a compressed JPG image at a lower resolution and saved into a new PDF. Scanned documents and PDFs full of photos usually shrink the most." },
      { q: "Will I still be able to select and search the text?", a: "No. Because pages are saved as images, text in the compressed PDF can't be selected, copied or searched. Keep your original file if you need that." },
      { q: "Which compression level should I pick?", a: "Balanced suits most documents. Strong gives the smallest file for email or strict upload limits, and Light keeps more detail for printing or zooming in." },
      { q: "Why is my compressed PDF not smaller?", a: "PDFs that are mostly plain text are already compact, and turning their pages into images can make them bigger. The tool tells you when that happens so you can keep the original." },
      { q: "How do I reduce the size of a scanned PDF?", a: "Scanned PDFs are made of page images, so they shrink the most. Use Balanced for documents you will read on screen, or Strong if you need the smallest possible file." },
      { q: "Can I compress a PDF to a specific size, like 1 MB?", a: "There is no exact size setting, but the result shows the new size before you download. If Strong is still too big, remove pages you don't need with Split PDF and compress again." },
      { q: "Can I compress a PDF on my phone?", a: "Yes. Compress PDF runs in the browser on Android phones, iPhones and tablets, so there is no app to install." },
    ],
    related: ["compress-image", "split-pdf", "merge-pdf"],
  },
  {
    slug: "split-pdf",
    title: "Split PDF",
    category: "document",
    icon: Scissors,
    badges: [],
    description: "Extract page ranges or split every page into its own file.",
    intro: "Split a PDF by custom page ranges such as “1-3, 5”, into fixed-size chunks, or into single pages, with live thumbnails of what goes where. The file is split on your device and never uploaded.",
    seoTitle: "Split PDF – Extract Pages Online Free",
    metaDescription: "Split a PDF by page ranges, into equal chunks or into single pages, with live thumbnails. Free, no sign-up, and your file is processed on your own device.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 200,
    multiple: false,
    keywords: ["split pdf", "split pdf free", "extract pages from pdf", "separate pdf pages", "split pdf into multiple files", "pdf splitter", "extract one page from pdf"],
    steps: ["Drop a PDF to see its page thumbnails.", "Type page ranges (e.g. 1-3, 5), or choose every N pages or all pages.", "Split and download the parts or a ZIP."],
    features: ["Thumbnail preview of every part", "Custom range syntax", "Fixed chunk size", "ZIP download for many parts"],
    faqs: [
      { q: "How do I write page ranges?", a: "Separate ranges with commas. Each range becomes one file: “1-3, 5, 7-9” produces three PDFs. “8-” means page 8 to the end." },
      { q: "How do I extract a single page from a PDF?", a: "Type the page number in the ranges box, for example “4”, and split. You get a new PDF containing just that page." },
      { q: "Can I split a PDF into individual pages?", a: "Yes. Choose all pages to save every page as its own PDF; when there are many parts they are bundled into one ZIP download." },
    ],
    related: ["merge-pdf", "organize-pdf", "pdf-to-images"],
  },
  {
    slug: "organize-pdf",
    title: "Organize PDF",
    category: "document",
    icon: LayoutGrid,
    badges: [],
    description: "Reorder or delete PDF pages on a thumbnail grid.",
    intro: "See every page of your PDF as a thumbnail. Drag to reorder, delete the pages you do not need and save a new PDF. Everything runs locally, so the document never leaves your device.",
    seoTitle: "Reorder & Delete PDF Pages Online Free",
    metaDescription: "Rearrange PDF pages by drag and drop and delete the ones you don't need, on a live thumbnail grid. Free and lossless, with no upload: files stay on your device.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 200,
    multiple: false,
    keywords: ["organize pdf", "reorder pdf pages", "rearrange pdf pages", "delete pages from pdf", "remove pages from pdf", "change page order in pdf", "pdf page organizer"],
    steps: ["Drop a PDF to load page thumbnails.", "Drag pages to reorder and delete the ones you don’t need.", "Save and download the reorganized PDF."],
    features: ["Live page thumbnails", "Drag-and-drop or arrow reordering", "Delete and restore pages", "Lossless page copying"],
    faqs: [
      { q: "How do I rearrange pages in a PDF?", a: "Drop the PDF, then drag the page thumbnails into the new order or use the arrow buttons. Save, and the PDF downloads with its pages in that order." },
      { q: "How do I delete pages from a PDF?", a: "Click the delete button on each page you want to remove. Deleted pages can be restored until you save." },
      { q: "Is quality reduced?", a: "No. Pages are copied as-is into the new file; nothing is re-rendered." },
    ],
    related: ["rotate-pdf", "split-pdf", "merge-pdf"],
  },
  {
    slug: "images-to-pdf",
    title: "Images to PDF",
    category: "document",
    icon: Images,
    badges: ["Popular", "Batch"],
    description: "Combine JPG and PNG images into one PDF.",
    intro: "Turn photos, scans and screenshots into a single, properly paginated PDF. Reorder pages and choose page size, orientation and margins. Images are converted in your browser and never uploaded.",
    seoTitle: "JPG to PDF – Convert Images to PDF Free",
    metaDescription: "Convert JPG, PNG and other images to one PDF. Reorder pages and pick A4, Letter or fit-to-image size and margins. Free, no upload: images stay on your device.",
    accept: IMAGES,
    acceptLabel: IMAGE_LABEL,
    maxSizeMB: 50,
    multiple: true,
    keywords: ["jpg to pdf", "image to pdf", "png to pdf", "convert jpg to pdf free", "photos to pdf", "combine images into one pdf", "convert pictures to pdf", "multiple images to pdf"],
    steps: ["Add your images.", "Drag to reorder; choose page size, orientation and margins.", "Create the PDF and download it."],
    features: ["Fit-to-image, A4 or Letter pages", "Portrait, landscape or automatic orientation", "JPG and PNG embedded without re-encoding", "EXIF rotation respected"],
    faqs: [
      { q: "How do I convert multiple JPGs into one PDF?", a: "Add all the images at once, drag them into order and create the PDF. Each image becomes one page of the same document." },
      { q: "Is image quality reduced?", a: "No. JPG and PNG files are embedded as-is; other formats are converted losslessly to PNG." },
      { q: "Which page size should I choose?", a: "Fit to image keeps each page the exact shape of its photo. Choose A4 or Letter when the PDF will be printed or submitted as a document." },
      { q: "Can I combine JPG and PNG images in one PDF?", a: "Yes. Add any mix of JPG and PNG images and they are placed in one PDF, one image per page, in the order you set." },
      { q: "Can I convert iPhone HEIC photos?", a: "Convert them to JPG with HEIC to JPG first, then add the JPGs here. To have your iPhone save JPG from now on, set Camera › Formats to Most Compatible." },
      { q: "Can I convert JPG to PDF on my phone?", a: "Yes. Images to PDF works in the browser on Android and iPhone, so you can turn photos of documents into a PDF without an app." },
    ],
    related: ["pdf-to-images", "merge-pdf", "image-converter", "compress-image"],
  },
  {
    slug: "pdf-to-images",
    title: "PDF to Images",
    category: "document",
    icon: FileImage,
    badges: ["New"],
    description: "Export every PDF page as a high-resolution PNG or JPG.",
    intro: "Render each page of a PDF at up to 300 DPI and download the pages as PNG or JPG images, bundled into a ZIP. The PDF is rendered on your device, so it is never uploaded.",
    seoTitle: "PDF to JPG – Convert PDF to Images Free",
    metaDescription: "Convert PDF pages to high-quality JPG or PNG images at up to 300 DPI, for all pages or a range, downloaded as a ZIP. Free, and your PDF is never uploaded.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 200,
    multiple: false,
    keywords: ["pdf to jpg", "pdf to png", "pdf to image", "convert pdf to jpg free", "pdf to jpg high quality", "save pdf page as image", "pdf to image converter"],
    steps: ["Drop a PDF.", "Pick the format, resolution and which pages to export.", "Convert and download a ZIP of images."],
    features: ["72–300 DPI output", "PNG or JPG with quality control", "Export all pages or a range", "ZIP download"],
    faqs: [
      { q: "Which DPI should I use?", a: "150 DPI is good for screens, 300 DPI for printing. Higher DPI means larger files." },
      { q: "Can I convert only one page of a PDF to JPG?", a: "Yes. Enter a page range such as “3” or “2-5” and only those pages are exported." },
      { q: "Should I choose PNG or JPG?", a: "JPG gives smaller files and suits photos and scans. PNG is lossless and keeps text and line art crisp, at a larger file size." },
      { q: "Can I convert a PDF to JPG on my phone?", a: "Yes. It runs in mobile browsers, and multiple pages download together as a ZIP." },
    ],
    related: ["images-to-pdf", "split-pdf", "compress-image", "image-converter"],
  },
  {
    slug: "sign-pdf",
    title: "Sign PDF",
    category: "document",
    icon: Signature,
    badges: ["Popular"],
    description: "Draw or upload a signature and place it on any page.",
    intro: "Draw your signature with a mouse, trackpad or finger — or upload an image of it — then drag and resize it onto any page and save a signed PDF. The document and your signature stay on your device.",
    seoTitle: "Sign PDF Online Free – Add a Signature",
    metaDescription: "Draw or upload your signature and place it anywhere on a PDF. Sign documents for free with no account and no watermark, and without uploading the file.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 100,
    multiple: false,
    keywords: ["sign pdf", "sign pdf online free", "add signature to pdf", "electronic signature pdf", "e-sign pdf", "sign a pdf without printing", "draw signature on pdf"],
    steps: ["Drop the PDF to sign.", "Draw or upload your signature, then drag and resize it on the page.", "Apply and download the signed PDF."],
    features: ["Smooth signature pad with pen colours", "Upload a signature image (transparent PNG works best)", "Drag to position, handle to resize", "Place on several pages"],
    faqs: [
      { q: "How do I sign a PDF without printing it?", a: "Drop the PDF here, draw your signature with a mouse, trackpad or finger, then drag it into place and download the signed file. No printer or scanner needed." },
      { q: "Can I sign more than one page?", a: "Yes. Place the signature on as many pages as you need before applying." },
      { q: "Is this a legally binding digital signature?", a: "It adds a visual signature image. It does not add a cryptographic certificate-based signature, so check what the recipient requires for formal contracts." },
      { q: "Can I sign a PDF on my phone?", a: "Yes. Open Sign PDF in your phone's browser and draw your signature with your finger, then place it on the page." },
    ],
    related: ["add-page-numbers", "organize-pdf", "merge-pdf"],
  },
  {
    slug: "edit-pdf",
    title: "Edit PDF",
    heading: "Edit PDF Online: Change Text, Add Images, Sign and Annotate",
    category: "document",
    icon: FilePenLine,
    badges: ["New", "Live"],
    description: "Edit text in a PDF, add images, sign, annotate and fill forms.",
    intro: "Click any line in your PDF to retype it, or add new text, images, signatures, links, form fields, whiteout, highlights and shapes right on the page. You can also fill in existing forms, insert or delete pages, and find and replace words. Prefer to start fresh? The Custom PDF Builder designs a new PDF with per-letter styling. Everything happens on your device.",
    seoTitle: "Edit PDF Online Free – Change Text, Sign & Annotate",
    metaDescription: "Edit PDF text in place, add images, signatures, links and form fields, white out, highlight and draw, then download. Free, with no upload: your PDF stays on your device.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 100,
    multiple: false,
    keywords: [
      "edit pdf",
      "edit pdf online free",
      "pdf editor",
      "edit text in pdf",
      "change text in pdf",
      "add text to pdf",
      "add image to pdf",
      "sign pdf online",
      "whiteout pdf",
      "highlight pdf",
      "fill pdf form",
      "add fillable fields to pdf",
      "add link to pdf",
      "find and replace in pdf",
      "create pdf online",
    ],
    howToTitle: "How to Edit a PDF Online",
    steps: [
      "Open “Edit existing PDF” and drop your PDF. Every page appears in the editor.",
      "Choose Text and click any line to retype it (the font, size and colour are matched), or click an empty spot to add new text.",
      "Use Images, Sign, Links, Forms, Whiteout, Annotate and Shapes from the toolbar to add to the page. Drag items to move them and pull a corner to resize.",
      "Fill in the PDF's own form fields right on the page, insert or delete pages, and use Find and replace for words that repeat.",
      "Press Download Edited PDF. Turn on “Permanently remove covered text” first if hidden text must not be recoverable.",
      "To design a new document instead, open “Custom PDF Builder”, pick a template and style any word or single letter.",
    ],
    features: [
      "Edit existing text in place, with the font, size and colour matched",
      "Add text in Helvetica, Times or Courier with bold, italic, underline and colour",
      "Images, and signatures you type, draw or upload (saved for next time)",
      "Links to websites, email addresses, phone numbers or pages",
      "Add fillable text, checkbox, dropdown and radio fields, or fill existing ones",
      "Whiteout, highlight, strikethrough, underline and freehand drawing",
      "Rectangles, ellipses, lines and arrows with border and fill colours",
      "Find and replace, undo and redo, insert and delete pages, zoom",
      "Custom PDF Builder with templates and per-letter styling",
    ],
    faqs: [
      {
        q: "How does editing existing text work?",
        a: "Choose Text and click a line. The editor reads the line from the PDF, covers the original and puts an editable copy in the same place, in the closest standard font (Helvetica, Times or Courier) with the same size, weight and colour. Embedded fonts usually contain only the letters the document already uses, so the replacement uses a standard font rather than the original one.",
      },
      {
        q: "Is the old text really gone?",
        a: "Edits and whiteout are drawn over the original, so the old words can still be copied or found with search. Turn on “Permanently remove covered text” before downloading: the pages you changed are then saved as images, so nothing underneath survives. Text on those pages is no longer selectable.",
      },
      {
        q: "Which characters can I type?",
        a: "Text is saved in the standard PDF fonts, which cover English and Western European languages, including accents, curly quotes, dashes and the euro sign. Other scripts, such as Urdu, Arabic, Hindi or Chinese, can't be saved this way and are replaced by “?”. The editor warns you when that happens.",
      },
      {
        q: "Can I edit a scanned PDF?",
        a: "A scan is a picture of the page, so it has no text to click. You can still add text, images, signatures, whiteout, highlights and shapes on top of it.",
      },
      {
        q: "Are my signatures stored anywhere?",
        a: "Only in your own browser, if you leave “Save for next time” on. They are never uploaded, and you can delete them from the signature window at any time.",
      },
      {
        q: "How is the Custom PDF Builder different?",
        a: "The builder creates a new document from a template instead of changing an existing one. Every character is live text, so you can give any word or single letter its own colour, weight, italic, underline, font and letter spacing.",
      },
    ],
    related: ["merge-pdf", "split-pdf", "compress-pdf", "organize-pdf"],
  },
  {
    slug: "rotate-pdf",
    title: "Rotate PDF",
    category: "document",
    icon: RotateCw,
    badges: [],
    description: "Rotate individual pages or all pages by 90°, 180° or 270°.",
    intro: "Fix sideways or upside-down pages. Rotate pages one by one from the thumbnail grid or all at once. Your PDF is processed in the browser and never leaves your device.",
    seoTitle: "Rotate PDF Pages Online Free",
    metaDescription: "Rotate one PDF page or all of them by 90°, 180° or 270° and save the result permanently. Free and lossless, with no upload: your PDF stays on your device.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 200,
    multiple: false,
    keywords: ["rotate pdf", "rotate pdf pages", "rotate pdf and save", "rotate pdf free", "turn pdf sideways", "fix upside down pdf", "rotate one page in pdf"],
    steps: ["Drop a PDF.", "Rotate single pages or all pages by 90°, 180° or 270°.", "Save and download."],
    features: ["Per-page rotation", "Rotate all pages at once", "Live thumbnails", "Lossless — rotation is a page attribute"],
    faqs: [
      { q: "Will the rotation be saved permanently?", a: "Yes. The downloaded PDF stores the new orientation, so it opens the right way up in any viewer." },
      { q: "Can I rotate just one page?", a: "Yes. Use the rotate buttons on a single thumbnail, or rotate every page at once." },
      { q: "Does rotating reduce quality?", a: "No. Rotation is stored as a page attribute; the content is not re-rendered." },
    ],
    related: ["organize-pdf", "split-pdf", "add-page-numbers"],
  },
  {
    slug: "add-page-numbers",
    title: "Add Page Numbers",
    category: "document",
    icon: Hash,
    badges: [],
    description: "Stamp “Page X of Y” style numbers onto a PDF.",
    intro: "Number the pages of a PDF with a custom format, font size, position and starting number. The numbers are stamped in your browser, so the file is never uploaded.",
    seoTitle: "Add Page Numbers to PDF Online Free",
    metaDescription: "Number PDF pages with formats like “Page 1 of 10”, in six positions, any font size and a custom starting number. Free, with no upload: processed on your device.",
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 200,
    multiple: false,
    keywords: ["add page numbers to pdf", "number pdf pages", "insert page numbers in pdf", "pdf page numbering", "page x of y pdf", "add page numbers to pdf free"],
    steps: ["Drop a PDF.", "Choose the format, position, size and first page.", "Apply and download the numbered PDF."],
    features: ["Formats like “Page {n} of {total}” or “{n}”", "Six positions (top/bottom × left/centre/right)", "Font size, colour and margin", "Skip the first page(s)"],
    faqs: [
      { q: "Can I use the “Page 1 of 10” format?", a: "Yes. Use the format “Page {n} of {total}”, or just “{n}” for plain numbers." },
      { q: "Can I skip the cover page?", a: "Yes. Choose which page to start stamping from, and the pages before it are left unnumbered." },
      { q: "Can I start numbering at a different number?", a: "Yes. Set the starting number and choose which page to start stamping from." },
    ],
    related: ["sign-pdf", "merge-pdf", "rotate-pdf"],
  },

  // ───────────────────────────── Image ─────────────────────────────
  {
    slug: "compress-image",
    title: "Compress Image",
    category: "image",
    icon: ImageDown,
    badges: ["Popular", "Batch"],
    heading: "Compress Image to 100 KB, 50 KB or 20 KB",
    description: "Shrink photos to 100 KB, 50 KB or any size in KB.",
    intro: "Reduce any photo from several MB down to 100 KB, 50 KB or even 20 KB for online forms, job portals and email. Pick a target size, compare before and after, and download. Images are compressed on your device and never uploaded.",
    seoTitle: "Compress Image to 100KB, 50KB or 20KB",
    metaDescription: "Compress JPG, PNG and WebP images to 100 KB, 50 KB, 20 KB or any size in KB. Free batch compression with a before/after preview, and no upload.",
    accept: [...IMAGES, ...HEIC],
    acceptLabel: `${IMAGE_LABEL}, HEIC`,
    maxSizeMB: 50,
    multiple: true,
    keywords: ["compress image", "image compressor", "compress image to 100kb", "compress image to 50kb", "compress image to 20kb", "compress image in kb", "reduce image size in kb", "compress jpg", "compress png", "reduce photo file size", "compress jpg online without losing quality"],
    steps: ["Add one or more images: JPG, PNG, WebP, GIF, BMP, AVIF or iPhone HEIC.", "Pick a target size such as 100 KB, or type an exact size in KB.", "Compare before and after, then download the smaller images."],
    features: ["Target size presets from 20 KB to 1 MB, or any KB", "Reaches the target even from multi-MB photos", "Draggable before/after comparison", "Batch compression with ZIP download"],
    faqs: [
      { q: "How do I compress an image to 100 KB?", a: "Pick 100 KB as the target size and press Compress. Quality is lowered step by step, and very large photos are also scaled down, until the file fits under 100 KB." },
      { q: "What is the most common image size limit?", a: "100 KB is the most common limit on job portals and online application forms. Passport-size photos are often limited to 50 KB and scanned signatures to 20 KB, so check what the form asks for." },
      { q: "Will compression reduce image quality?", a: "Lossy formats trade a little detail for size, but at 75–85% quality the difference is hard to see. Use the before/after slider to check before you download." },
      { q: "Which format compresses best?", a: "WebP is usually 25–35% smaller than JPG at the same visual quality. PNG is best for graphics with flat colours." },
      { q: "Can I compress an image to 50 KB or 20 KB?", a: "Yes. Pick 50 KB or 20 KB, or type any size from 5 KB upwards. If lowering the quality isn't enough, the image is also scaled down until it fits, and the result tells you." },
      { q: "Is it safe to compress passport and ID photos here?", a: "Yes. Images are compressed inside your browser and never uploaded, so nobody else can see your documents." },
      { q: "Can I change the format while compressing?", a: "Yes. Keep the original format or save as JPG, PNG or WebP. JPG and WebP give much smaller files for photos." },
    ],
    related: ["resize-image", "image-converter", "crop-image", "images-to-pdf"],
  },
  {
    slug: "resize-image",
    title: "Resize Image",
    category: "image",
    icon: Scaling,
    badges: ["Batch"],
    description: "Scale images by exact pixels or percentage.",
    intro: "Resize one or many images to exact pixel dimensions or by percentage, with an aspect-ratio lock and high-quality resampling. Images are resized in your browser and stay on your device.",
    seoTitle: "Resize Image Online – Change Pixel Size",
    metaDescription: "Resize images to exact pixels or by percentage, with aspect-ratio lock and social media presets. Batch resize JPG, PNG and WebP for free, with no upload.",
    accept: IMAGES,
    acceptLabel: IMAGE_LABEL,
    maxSizeMB: 50,
    multiple: true,
    keywords: ["resize image", "resize image online", "change image size", "resize image to specific pixels", "resize photo", "image resizer", "resize image for instagram", "batch resize images"],
    steps: ["Add your images.", "Set width and height in pixels or a percentage.", "Resize and download."],
    features: ["Pixel or percentage mode", "Aspect ratio lock", "Social media size presets", "High-quality multi-step downscaling"],
    faqs: [
      { q: "How do I resize an image without distorting it?", a: "Keep the aspect-ratio lock on: when you change the width, the height follows automatically so nothing gets stretched." },
      { q: "Can I resize many images at once?", a: "Yes. Add several images and the same width, height or percentage is applied to each one." },
      { q: "Will enlarging make images sharper?", a: "No. Upscaling cannot add detail that is not in the original; it will look softer." },
    ],
    related: ["crop-image", "compress-image", "image-converter"],
  },
  {
    slug: "image-converter",
    title: "Image Converter",
    category: "image",
    icon: RefreshCw,
    badges: ["Batch"],
    description: "Convert images between JPG, PNG, WebP and BMP.",
    intro: "Convert any common image, including iPhone HEIC photos, to JPG, PNG, WebP or BMP in bulk, with quality control and a background fill for transparent images. Conversion happens locally, with no upload.",
    seoTitle: "Image Converter – PNG, JPG, WebP Free",
    metaDescription: "Convert images between JPG, PNG, WebP and BMP in bulk: PNG to JPG, WebP to JPG, SVG to PNG and more. Free, with quality control and no upload to a server.",
    accept: [...IMAGES, ...HEIC, "image/svg+xml", ".svg"],
    acceptLabel: `${IMAGE_LABEL}, HEIC, SVG`,
    maxSizeMB: 50,
    multiple: true,
    keywords: ["image converter", "png to jpg", "heic to jpg", "webp to jpg", "webp to png", "jpg to png", "svg to png", "convert image to jpg", "image format converter"],
    steps: ["Add images in any common format.", "Pick JPG, PNG, WebP or BMP and the quality.", "Convert and download one by one or as a ZIP."],
    features: ["JPG, PNG, WebP and BMP output", "Quality control for lossy formats", "Background colour for transparency", "ZIP download for batches"],
    faqs: [
      { q: "How do I convert WebP to JPG?", a: "Add the WebP files, choose JPG as the output format, set the quality and convert. Download each file or all of them as a ZIP." },
      { q: "Which format should I choose?", a: "JPG for photos you want to share, PNG for screenshots, graphics and anything with transparency, and WebP for the smallest files on the web." },
      { q: "What happens to transparency when converting to JPG or BMP?", a: "Those formats are saved without transparency, so transparent pixels are filled with the background colour you choose." },
    ],
    related: ["compress-image", "resize-image", "images-to-pdf"],
  },
  {
    slug: "crop-image",
    title: "Crop Image",
    category: "image",
    icon: Crop,
    badges: [],
    description: "Crop with an interactive box and aspect presets.",
    intro: "Drag a bounding box to crop your image, or lock it to aspect ratios like 1:1, 16:9 and 4:3. The image is cropped on your device and never uploaded.",
    seoTitle: "Crop Image Online Free – Aspect Presets",
    metaDescription: "Crop photos with a draggable box or exact pixel values, and lock to 1:1, 4:3, 16:9 or 9:16. Free, at full resolution, and your image never leaves your device.",
    accept: IMAGES,
    acceptLabel: IMAGE_LABEL,
    maxSizeMB: 50,
    multiple: false,
    keywords: ["crop image", "crop image online", "crop photo", "image cropper", "crop image to square", "crop picture", "crop image 16:9"],
    steps: ["Drop an image.", "Drag the crop box or pick an aspect preset.", "Crop and download."],
    features: ["Draggable, resizable crop box", "1:1, 4:3, 16:9, 9:16 and free presets", "Exact pixel inputs", "Rule-of-thirds guides"],
    faqs: [
      { q: "How do I crop an image to a square?", a: "Pick the 1:1 preset, drag the box over the part you want to keep, then crop and download." },
      { q: "Can I crop to exact pixel dimensions?", a: "Yes. Type the position, width and height in pixels and the crop box follows." },
      { q: "Is the crop applied at full resolution?", a: "Yes. The preview is scaled down, but the crop is applied to the original pixels." },
    ],
    related: ["resize-image", "rotate-flip-image", "meme-generator"],
  },
  {
    slug: "rotate-flip-image",
    title: "Rotate & Flip Image",
    category: "image",
    icon: FlipHorizontal,
    badges: ["Batch"],
    description: "Rotate 90° either way and flip horizontally or vertically.",
    intro: "Fix sideways photos and mirror images. Rotate in 90° steps and flip horizontally or vertically, for one image or a batch. Your photos are processed in the browser and stay on your device.",
    seoTitle: "Rotate & Flip Image Online Free",
    metaDescription: "Rotate images 90° left or right and flip or mirror them horizontally or vertically. Works on one photo or a whole batch, free and with no upload to any server.",
    accept: IMAGES,
    acceptLabel: IMAGE_LABEL,
    maxSizeMB: 50,
    multiple: true,
    keywords: ["rotate image", "flip image", "mirror image", "rotate photo", "flip image horizontally", "mirror image online", "rotate image 90 degrees"],
    steps: ["Add images.", "Rotate and flip using the controls.", "Apply and download."],
    features: ["Rotate clockwise or counter-clockwise", "Horizontal and vertical flip", "Applies to every image in a batch", "Lossless with PNG output"],
    faqs: [
      { q: "How do I mirror an image?", a: "Flip it horizontally to mirror it left to right, or vertically to turn it upside down, then download." },
      { q: "Can I rotate several photos at once?", a: "Yes. The rotation and flip you choose are applied to every image you add." },
      { q: "Does rotating JPG lose quality?", a: "The image is re-encoded at high quality (95%). Choose PNG output for a fully lossless result." },
    ],
    related: ["crop-image", "resize-image", "image-converter", "rotate-pdf"],
  },
  {
    slug: "watermark-image",
    title: "Watermark Image",
    category: "image",
    icon: Stamp,
    badges: ["Batch"],
    description: "Add text or logo watermarks with opacity and position.",
    intro: "Protect your images with a text or logo watermark. Control opacity, size, rotation and position, or tile it across the whole image. Watermarks are applied on your device, so originals are never uploaded.",
    seoTitle: "Add Watermark to Photos Online Free",
    metaDescription: "Add a text or logo watermark to photos with control over opacity, size, rotation and position, or tile it. Batch watermark images for free, with no upload.",
    accept: IMAGES,
    acceptLabel: IMAGE_LABEL,
    maxSizeMB: 50,
    multiple: true,
    keywords: ["watermark image", "add watermark to photo", "add logo to photo", "watermark photos free", "batch watermark images", "text watermark", "transparent watermark"],
    steps: ["Add the images to watermark.", "Type text or upload a logo, then set position, opacity and size.", "Apply and download."],
    features: ["Text or image watermarks", "9-point placement or tiled pattern", "Opacity, size and rotation controls", "Applied to every image in the batch"],
    faqs: [
      { q: "How do I add my logo as a watermark?", a: "Switch to an image watermark and upload your logo (a transparent PNG gives the cleanest result), then set its size, opacity and position." },
      { q: "Does the watermark scale with image size?", a: "Yes. Size is relative to each image's width, so it looks consistent across a batch." },
      { q: "Do you add your own watermark too?", a: "No. Only the watermark you design is added; we never stamp our own branding on your images." },
    ],
    related: ["meme-generator", "compress-image", "resize-image", "sign-pdf"],
  },
  {
    slug: "meme-generator",
    title: "Meme Generator",
    category: "image",
    icon: Laugh,
    badges: [],
    description: "Add classic top and bottom Impact captions to any image.",
    intro: "Create memes with bold Impact captions and a black outline at the top and bottom of any image. Your picture is never uploaded: the meme is drawn right in your browser.",
    seoTitle: "Meme Generator – Make a Meme Free",
    metaDescription: "Make a meme from any image with classic bold top and bottom captions. Free, with no watermark and no sign-up, and your picture is never uploaded to a server.",
    accept: IMAGES,
    acceptLabel: IMAGE_LABEL,
    maxSizeMB: 20,
    multiple: false,
    keywords: ["meme generator", "meme maker", "make a meme", "meme generator no watermark", "add text to image", "caption image", "impact font meme"],
    steps: ["Drop an image.", "Type the top and bottom text and style it.", "Download your meme."],
    features: ["Impact font with black outline", "Automatic line wrapping", "Font size, fill and outline colour", "Uppercase toggle"],
    faqs: [
      { q: "What font do memes use?", a: "The classic meme font is Impact in white with a black outline. The generator uses Impact where it's installed and a matching bold font elsewhere." },
      { q: "Can I use my own picture?", a: "Yes. Drop any photo or screenshot in JPG, PNG, WebP, GIF, BMP or AVIF format and add your captions on top." },
      { q: "Is there a watermark on my meme?", a: "No. Nothing is added beyond your text." },
    ],
    related: ["watermark-image", "crop-image", "resize-image"],
  },

  // ───────────────────────────── Audio ─────────────────────────────
  {
    slug: "audio-cutter",
    title: "Audio Cutter",
    category: "audio",
    icon: AudioLines,
    badges: ["Popular"],
    description: "Trim audio on a waveform with draggable handles.",
    intro: "Cut a section out of any song or recording. Drag the start and end handles on the waveform, preview the selection and export it as WAV or MP3. The audio is edited on your device and never uploaded.",
    seoTitle: "Audio Cutter & MP3 Cutter Online Free",
    metaDescription: "Free online audio cutter and MP3 cutter: trim songs on a waveform, remove a section, add fades and export MP3 or WAV. No sign-up, and nothing is uploaded.",
    accept: AUDIO,
    acceptLabel: AUDIO_LABEL,
    maxSizeMB: 200,
    multiple: false,
    keywords: ["audio cutter", "mp3 cutter", "mp3 cutter online free", "audio cutter online", "cut mp3 online", "cut audio online", "trim audio", "song cutter", "music cutter", "sound cutter", "mp3 clipper", "ringtone maker", "mp3 trimmer", "cut a song"],
    steps: [
      "Drop an MP3, WAV, M4A or other audio file up to 200 MB.",
      "Drag the handles on the waveform or type exact start and end times, choose Keep or Remove selection, and play it to check.",
      "Add a fade in or fade out if you like, then export the cut as MP3 (128–320 kbps) or WAV.",
    ],
    features: ["Waveform with draggable start and end handles", "Exact start and end times", "Keep the selection or remove it from the middle", "Fade in and fade out up to 10 seconds", "MP3 at 128–320 kbps or lossless WAV"],
    faqs: [
      { q: "How do I cut part of a song?", a: "Drop the file, drag the start and end handles around the part you want (or type exact times), preview it and export." },
      { q: "How do I cut an MP3 online for free?", a: "Open the MP3 here, select the part to keep on the waveform and press Export. It is free, needs no sign-up and adds no watermark or jingle, and the file is cut in your browser rather than uploaded." },
      { q: "Can I remove a part from the middle of a recording?", a: "Yes. Select the section you don't want and switch the mode to Remove selection. The parts before and after it are joined and exported as one file." },
      { q: "Can I make a ringtone?", a: "Yes. Select up to 30 seconds, add a short fade and export as MP3." },
      { q: "Which formats can I cut?", a: "MP3, WAV, OGG, FLAC, AAC, M4A and other formats your browser can play. The result is saved as MP3 or WAV." },
      { q: "Can I cut audio on my phone?", a: "Yes. Audio Cutter works in mobile browsers on Android and iPhone; drag the handles on the waveform with your finger." },
      { q: "Does cutting reduce audio quality?", a: "Exporting as WAV adds no further compression. MP3 export is much smaller; choose 256 or 320 kbps if you want to keep as much quality as possible." },
    ],
    related: ["audio-joiner", "volume-booster", "audio-speed", "reverse-audio"],
  },
  {
    slug: "audio-joiner",
    title: "Audio Joiner",
    category: "audio",
    icon: ListMusic,
    badges: ["Batch"],
    description: "Join multiple tracks into one, in any order.",
    intro: "Combine several audio files into a single track in any order, with an optional gap or crossfade between them. Tracks are joined in your browser, so they stay on your device.",
    seoTitle: "Audio Joiner – Merge MP3 Files Online",
    metaDescription: "Join MP3, WAV and other audio files into one track in any order, with a gap or crossfade between songs. Free and without sign-up, processed on your device.",
    accept: AUDIO,
    acceptLabel: AUDIO_LABEL,
    maxSizeMB: 200,
    multiple: true,
    keywords: ["audio joiner", "merge mp3", "join mp3 files", "combine audio files", "merge audio online", "mp3 merger", "combine songs into one"],
    steps: ["Add two or more audio files.", "Reorder them and set a gap or crossfade.", "Join and download."],
    features: ["Drag-and-drop track order", "Gap or crossfade between tracks", "Mixed formats and sample rates", "MP3 or WAV export"],
    faqs: [
      { q: "How do I combine songs into one file?", a: "Add the tracks, drag them into order, choose a gap or crossfade, then join and download a single MP3 or WAV." },
      { q: "Can I add a crossfade between tracks?", a: "Yes. Set a crossfade so each track blends into the next, or a gap for silence between them." },
      { q: "Can I join files with different formats?", a: "Yes. Every file is decoded to the same sample rate before joining." },
    ],
    related: ["audio-cutter", "volume-booster", "audio-speed", "merge-pdf"],
  },
  {
    slug: "audio-speed",
    title: "Audio Speed Changer",
    category: "audio",
    icon: Gauge,
    badges: [],
    description: "Change speed from 0.5x to 2x without changing pitch.",
    intro: "Speed up or slow down audio between 0.5x and 2.0x. Pitch lock keeps voices and instruments in their original key. Processing happens on your device, with no upload.",
    seoTitle: "Audio Speed Changer – MP3 Speed Online",
    metaDescription: "Free audio speed changer: speed up or slow down MP3, M4A, WAV and voice recordings from 0.5x to 2x, with pitch lock. Export MP3 or WAV, no upload needed.",
    accept: AUDIO,
    acceptLabel: AUDIO_LABEL,
    maxSizeMB: 200,
    multiple: false,
    keywords: ["audio speed changer", "mp3 speed changer", "mp3 speed editor", "change audio speed", "speed up audio", "slow down audio", "audio slower online", "slow down mp3", "speed up mp3", "voice speed changer", "change tempo without changing pitch"],
    steps: [
      "Drop an MP3, M4A, WAV or other audio file up to 200 MB.",
      "Pick a preset from 0.5x to 2x or drag the slider in 0.05 steps, choose whether to keep the original pitch, and listen to the preview.",
      "Apply the new speed and download the result as MP3 or WAV.",
    ],
    features: ["0.5x – 2.0x in 0.05 steps, with one-click presets", "Pitch lock (time-stretch) so voices sound natural", "Instant preview of the setting", "MP3 (128–320 kbps) or WAV export"],
    faqs: [
      { q: "How do I slow down a song without changing the pitch?", a: "Set the speed below 1.0x and keep pitch lock on. The tempo slows while the key stays the same." },
      { q: "How do I speed up an MP3?", a: "Drop the MP3, choose a speed above 1x, such as 1.25x or 1.5x, check it in the preview and press Apply. The faster version downloads as MP3 or WAV." },
      { q: "Can I speed up a podcast or lecture?", a: "Yes. Speeds of 1.25x–1.5x with pitch lock keep speech clear while saving time." },
      { q: "Can I change the speed of an M4A file or voice recording?", a: "Yes. M4A, AAC, OGG, FLAC, WAV and other formats your browser can play are accepted, including voice memos. The result is saved as MP3 or WAV, not M4A." },
      { q: "What is pitch lock?", a: "With pitch lock the tempo changes but the key stays the same. Without it, faster audio also sounds higher, like a tape machine." },
    ],
    related: ["audio-cutter", "volume-booster", "audio-joiner", "reverse-audio"],
  },
  {
    slug: "volume-booster",
    title: "Volume Booster",
    category: "audio",
    icon: Volume2,
    badges: [],
    description: "Boost gain up to 300% or normalize, with a peak limiter.",
    intro: "Make quiet recordings louder. Boost volume up to 300% with a limiter that prevents clipping, or normalize the peak level. Your recording is processed locally and never uploaded.",
    seoTitle: "Volume Booster – Make Audio Louder Free",
    metaDescription: "Increase the volume of MP3 and other audio up to 300% with a limiter that prevents clipping, or normalize the peak level. Free and private, with no upload.",
    accept: AUDIO,
    acceptLabel: AUDIO_LABEL,
    maxSizeMB: 200,
    multiple: false,
    keywords: ["volume booster", "increase audio volume", "make mp3 louder", "boost mp3 volume", "normalize audio", "audio amplifier online", "increase volume of audio file"],
    steps: ["Drop an audio file.", "Choose Boost (percentage) or Normalize (target peak).", "Preview, process and download."],
    features: ["Up to 300% gain", "Peak normalization to a target dB", "Peak limiter to avoid clipping", "Live preview through a GainNode"],
    faqs: [
      { q: "How do I make a quiet recording louder?", a: "Choose Boost, raise the percentage until it sounds right in the preview, then process and download." },
      { q: "Will boosting cause distortion?", a: "The peak limiter stops the waveform from clipping. Very large boosts can still sound squashed, so preview before you download." },
      { q: "Boost or normalize?", a: "Normalize raises the loudest peak to the target — safe and predictable. Boost pushes further and relies on the limiter." },
    ],
    related: ["audio-cutter", "audio-speed", "audio-joiner"],
  },
  {
    slug: "reverse-audio",
    title: "Reverse Audio",
    category: "audio",
    icon: Rewind,
    badges: [],
    description: "Play any audio backwards for creative effects.",
    intro: "Reverse an audio file so it plays backwards — for sound design, hidden messages or creative effects. The file is reversed in your browser and stays on your device.",
    seoTitle: "Reverse Audio – Play Songs Backwards",
    metaDescription: "Reverse any audio file so it plays backwards, preview it instantly and download it as MP3 or WAV. Free, works with most audio formats and nothing is uploaded.",
    accept: AUDIO,
    acceptLabel: AUDIO_LABEL,
    maxSizeMB: 200,
    multiple: false,
    keywords: ["reverse audio", "reverse song", "play audio backwards", "reverse mp3", "reverse sound", "backwards audio", "reverse voice recording"],
    steps: ["Drop an audio file.", "Preview the reversed audio.", "Download as MP3 or WAV."],
    features: ["Sample-accurate reversal", "Instant preview", "Works with any browser-decodable format", "MP3 or WAV export"],
    faqs: [
      { q: "How do I reverse a song?", a: "Drop the audio file, listen to the reversed preview, then download it as MP3 or WAV." },
      { q: "Does reversing change audio quality?", a: "No. The samples are reversed exactly. Export as WAV for a lossless file, or MP3 for a smaller one." },
      { q: "Can I reverse only part of a file?", a: "Trim the part first with the Audio Cutter, then reverse it here." },
    ],
    related: ["audio-cutter", "audio-speed", "volume-booster"],
  },

  // ───────────────────────────── Utilities ─────────────────────────────
  {
    slug: "qr-code",
    title: "QR Code Generator & Scanner",
    category: "utility",
    icon: QrCode,
    badges: ["Popular"],
    description: "Create styled QR codes for links, text or Wi-Fi — and scan them.",
    intro: "Generate QR codes for URLs, text, Wi-Fi networks, email and phone numbers with custom colours and error correction — or read a QR code from an image. Codes are made and scanned in your browser, so nothing is sent to a server.",
    seoTitle: "Free QR Code Generator & Scanner",
    metaDescription: "Create free QR codes for links, text, Wi-Fi, email and phone with custom colours, and download them as PNG or SVG. Scan QR codes from images too, no sign-up.",
    accept: IMAGES,
    acceptLabel: IMAGE_LABEL,
    maxSizeMB: 20,
    multiple: false,
    keywords: ["qr code generator", "free qr code generator", "qr code generator no expiration", "wifi qr code", "qr code scanner from image", "create qr code for link", "read qr code from image", "qr code svg"],
    steps: ["Choose a type (link, text, Wi-Fi…) and enter the details.", "Pick colours, size and error correction.", "Download PNG or SVG — or switch to Scan and drop an image."],
    features: ["Link, text, Wi-Fi, email and phone", "Custom colours, margin and size", "PNG and SVG download", "Scan QR codes from images"],
    faqs: [
      { q: "How do I make a QR code for my Wi-Fi?", a: "Choose Wi-Fi, enter the network name, password and security type, and download the code. Phones that scan it can join without typing the password." },
      { q: "Can I scan a QR code from a screenshot?", a: "Yes. Switch to Scan and drop the image or screenshot; the code is decoded right in your browser." },
      { q: "Do these QR codes expire?", a: "No. They encode your content directly; there is no redirect service involved." },
      { q: "What is the difference between static and dynamic QR codes?", a: "A static QR code stores your link or text inside the code itself, so it works for as long as that link works. A dynamic code points to a redirect on a company's server, which can stop working if the subscription ends. This generator makes static codes." },
      { q: "Can I change where a QR code points after printing it?", a: "Not with a static code, because the link is part of the image. Point the code at a page you control, such as your own website, and change that page instead." },
    ],
    related: ["barcode-generator", "color-picker", "word-counter"],
  },
  {
    slug: "barcode-generator",
    title: "Barcode Generator",
    category: "utility",
    icon: Barcode,
    badges: [],
    description: "Create Code128, EAN-13, UPC and more as SVG or PNG.",
    intro: "Generate printable barcodes in Code128, EAN-13, EAN-8, UPC-A, Code39 and ITF-14 formats, and download them as SVG or PNG. Barcodes are drawn in your browser, with nothing sent to a server.",
    seoTitle: "Barcode Generator – EAN, UPC, PNG & SVG",
    metaDescription: "Free barcode generator and maker: create EAN-13, UPC-A, Code 128, Code 39 and ITF-14 barcodes with check digits added, and download as PNG or SVG. No sign-up.",
    accept: [],
    acceptLabel: "",
    maxSizeMB: 0,
    multiple: false,
    keywords: ["barcode generator", "free barcode generator", "barcode maker", "barcode maker png", "barcode generator svg", "ean 13 barcode generator", "ean generator", "upc barcode generator", "12 digit upc barcode generator", "code 128 generator", "printable ean barcode", "create barcode online"],
    steps: [
      "Choose a format: Code 128, EAN-13, EAN-8, UPC-A, Code 39 or ITF-14.",
      "Enter the value. For EAN and UPC, leave off the last digit and the check digit is calculated for you. Adjust bar width, height, text and colours.",
      "Download the barcode as SVG for print artwork or as a high-resolution PNG.",
    ],
    features: ["Code 128, EAN-13, EAN-8, UPC-A, Code 39, ITF-14", "Live validation and automatic check digits", "Bar width, height, text size and colours", "SVG (vector) and 3× resolution PNG download"],
    faqs: [
      { q: "Which barcode type should I use?", a: "EAN-13 (or UPC-A in North America) for retail products, Code128 for shipping labels and inventory, and ITF-14 for outer cartons." },
      { q: "Can I download a barcode as PNG?", a: "Yes. Press PNG and the barcode is saved at three times the preview size, so it stays crisp in documents and on labels. Press SVG for a vector file that scales to any size." },
      { q: "How do I make a printable EAN-13 barcode for packaging?", a: "Choose EAN-13, enter the 12 digits of your product number and the check digit is added. Download the SVG for your packaging artwork, and keep the default black bars on white for reliable scanning." },
      { q: "How do I make a 12-digit UPC barcode?", a: "Choose UPC-A and enter the first 11 digits; the 12th, the check digit, is calculated for you. If you enter all 12, the last one must be a valid check digit." },
      { q: "Can this tool generate an EAN number for my product?", a: "No. It draws the barcode for a number you already have. Product numbers for retail EAN and UPC barcodes are issued by GS1, so that the number is unique to your company." },
      { q: "Can I print the barcodes?", a: "Yes. Download SVG for sharp printing at any size, or PNG for documents and labels." },
      { q: "Why is my EAN-13 value rejected?", a: "EAN-13 needs 12 or 13 digits. If you enter 13 digits, the last one must be a valid check digit." },
    ],
    related: ["qr-code", "color-picker", "word-counter", "case-converter"],
  },
  {
    slug: "word-counter",
    title: "Word & Character Counter",
    category: "utility",
    icon: TextCursorInput,
    badges: ["Live"],
    description: "Live word, character, sentence and reading-time stats.",
    intro: "Paste or type text to instantly count words, characters (with and without spaces), sentences, paragraphs, and estimate reading and speaking time. Your text stays in this browser tab and is never sent anywhere.",
    seoTitle: "Word Counter – Count Words & Characters",
    metaDescription: "Count words, characters with and without spaces, sentences and paragraphs as you type, plus reading time and top keywords. Free, and text stays in your tab.",
    accept: [],
    acceptLabel: "",
    maxSizeMB: 0,
    multiple: false,
    keywords: ["word counter", "character counter", "word count", "count characters online", "character count with spaces", "reading time calculator", "keyword density checker", "sentence counter"],
    steps: ["Paste or type your text.", "See the counts update as you type.", "Check keyword density and reading time."],
    features: ["Words, characters, sentences, paragraphs", "Reading and speaking time", "Top keywords", "Text is kept only in this tab"],
    faqs: [
      { q: "Does the character count include spaces?", a: "Both are shown: characters with spaces and characters without spaces." },
      { q: "How is reading time calculated?", a: "At 238 words per minute (average adult silent reading speed). Speaking time uses 150 words per minute." },
      { q: "Can I check keyword density?", a: "Yes. The most frequent words in your text are listed with their counts, so you can spot repetition." },
    ],
    related: ["case-converter", "qr-code", "barcode-generator"],
  },
  {
    slug: "case-converter",
    title: "Case Converter",
    category: "utility",
    icon: CaseSensitive,
    badges: ["Live"],
    description: "UPPERCASE, lowercase, Title Case, camelCase, snake_case and more.",
    intro: "Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case and CONSTANT_CASE in one click. Text is converted in your browser and never leaves your device.",
    seoTitle: "Case Converter – Change Text Case Online",
    metaDescription: "Convert text to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, kebab-case and more in one click. Free, instant and fully private.",
    accept: [],
    acceptLabel: "",
    maxSizeMB: 0,
    multiple: false,
    keywords: ["case converter", "uppercase to lowercase", "lowercase to uppercase", "title case converter", "sentence case", "camelcase converter", "snake case converter", "change text case"],
    steps: ["Paste your text.", "Click the case you want.", "Copy the result."],
    features: ["9 case styles", "Handles existing camelCase and snake_case input", "One-click copy", "Undo back to the original"],
    faqs: [
      { q: "How do I change all caps to lowercase?", a: "Paste the text and choose lowercase, or Sentence case to keep a capital at the start of each sentence." },
      { q: "Can I convert to camelCase or snake_case for code?", a: "Yes. camelCase, PascalCase, snake_case, kebab-case and CONSTANT_CASE are one click each, and existing camelCase input is split correctly." },
      { q: "Does Title Case keep small words lowercase?", a: "Yes. Articles and short prepositions (a, of, the, in…) stay lowercase unless they start the title." },
    ],
    related: ["word-counter", "barcode-generator", "qr-code"],
  },
  {
    slug: "color-picker",
    title: "Color Picker from Image",
    category: "utility",
    icon: Pipette,
    badges: ["New"],
    description: "Pick any pixel's colour and extract an image palette.",
    intro: "Upload an image and click any pixel to get its HEX, RGB and HSL values, with a magnifier for precision and an automatically extracted colour palette. The image is read on your device and never uploaded.",
    seoTitle: "Color Picker from Image – Get HEX Codes",
    metaDescription: "Open an image and click any pixel to get its HEX, RGB and HSL colour code, with a magnifier and an automatic colour palette. Free; the image is never uploaded.",
    accept: IMAGES,
    acceptLabel: IMAGE_LABEL,
    maxSizeMB: 30,
    multiple: false,
    keywords: ["color picker from image", "image color picker", "get color from image", "hex color from image", "eyedropper online", "color palette from image", "rgb from image"],
    steps: ["Drop an image.", "Hover to magnify and click to pick a colour.", "Copy HEX, RGB or HSL — or use the extracted palette."],
    features: ["Pixel-precise eyedropper with magnifier", "HEX, RGB and HSL with one-click copy", "Dominant colour palette", "History of picked colours"],
    faqs: [
      { q: "How do I find the HEX code of a colour in a picture?", a: "Drop the image, hover to magnify and click the pixel. The HEX, RGB and HSL values appear with a copy button." },
      { q: "Can I pick colours from a screenshot?", a: "Yes. Drop any screenshot or photo in JPG, PNG, WebP, GIF, BMP or AVIF format." },
      { q: "How is the palette chosen?", a: "Pixels are grouped with a median-cut algorithm and the most common colour groups are shown." },
    ],
    related: ["image-converter", "crop-image", "qr-code"],
  },
];

// ─────────────────────── Conversion pages ───────────────────────
// Landing pages for the most searched format pairs. Each reuses the Image Converter workspace with its target
// format preselected, and has its own copy, so it answers that one query rather than repeating the converter page.
// They are not listed as separate tools in the grid, footer or search.

interface ConversionSpec {
  from: string;
  to: "JPG" | "PNG" | "WebP";
  /** One-liner for cards and llms.txt. */
  description: string;
  intro: string;
  metaDescription: string;
  extraKeywords: string[];
  features: string[];
  faqs: ToolFaq[];
  /** Replaces the default related tools for this page. */
  related?: string[];
}

const MIME ={ JPG: "image/jpeg", PNG: "image/png", WebP: "image/webp" } as const;

function conversion(spec: ConversionSpec): ToolConfig {
  const slug = `${spec.from}-to-${spec.to}`.toLowerCase();
  const pair = `${spec.from} to ${spec.to}`;
  return {
    slug,
    title: `${pair} Converter`,
    category: "image",
    icon: ArrowRightLeft,
    badges: ["Batch"],
    description: spec.description,
    intro: spec.intro,
    seoTitle: `${pair} Converter – Free, No Upload`,
    metaDescription: spec.metaDescription,
    accept: [...IMAGES, ...HEIC, "image/svg+xml", ".svg"],
    acceptLabel: `${spec.from}, or any other common image`,
    maxSizeMB: 50,
    multiple: true,
    keywords: [`${pair.toLowerCase()}`, `convert ${pair.toLowerCase()}`, `${pair.toLowerCase()} converter`, `${pair.toLowerCase()} free`, ...spec.extraKeywords],
    steps: [`Add one or more ${spec.from} images.`, `${spec.to} is already selected; adjust the options if you like.`, `Convert and download each ${spec.to} or all of them as a ZIP.`],
    features: spec.features,
    faqs: spec.faqs,
    related: spec.related ?? ["image-converter", "compress-image", "resize-image"],
    variantOf: "image-converter",
    convertTo: MIME[spec.to],
    formats: [spec.from, spec.to],
  };
}

export const CONVERSIONS: ToolConfig[] = [
  conversion({
    from: "HEIC",
    to: "JPG",
    description: "Convert iPhone HEIC photos to JPG.",
    intro: "iPhones save photos as HEIC, which Windows, many websites and upload forms can't open. Convert HEIC to JPG in bulk so your photos work everywhere. The photos are decoded and converted on your device, never uploaded.",
    metaDescription: "Free HEIC to JPG converter: change iPhone photos to high-quality JPG that opens on Windows, Android and any website. Batch convert, no sign-up, no upload.",
    extraKeywords: ["heic to jpg free", "free heic to jpg converter", "convert heic to jpg free", "change heic to jpg", "heic to jpg high quality", "heic to jpeg", "iphone photo to jpg", "open heic file on windows", "convert heic"],
    features: ["Reads iPhone HEIC and HEIF photos", "Batch conversion with ZIP download", "Quality slider from 10% to 100%, 90% by default", "Can also save as PNG, WebP or BMP", "Runs in your browser"],
    faqs: [
      { q: "How do I convert HEIC to JPG for free?", a: "Add your HEIC photos, keep JPG selected and press Convert. Download each JPG or all of them as a ZIP. It is free, with no sign-up and no watermark." },
      { q: "Does converting HEIC to JPG lose quality?", a: "JPG is saved at 90% quality by default, which looks the same as the original for normal viewing. Raise the quality slider to 100% for the highest-quality JPG; the file gets larger than the HEIC either way." },
      { q: "Can I convert many HEIC photos at once?", a: "Yes. Add several photos in one go. Each takes a few seconds to decode, and the JPGs can be downloaded together as a ZIP." },
      { q: "What is a HEIC file?", a: "HEIC is the format iPhones and iPads use for photos since iOS 11. It makes photos about half the size of JPG, but Windows, Android apps and many websites can't open it." },
      { q: "Are my iPhone photos uploaded to convert them?", a: "No. The HEIC decoder runs inside your browser, so your photos never leave your device. It downloads once, about 3 MB, the first time you convert a HEIC photo." },
      { q: "How do I stop my iPhone saving HEIC?", a: "In the iPhone Settings app, open Camera › Formats and choose Most Compatible. New photos are then saved as JPG." },
    ],
    related: ["image-converter", "compress-image", "images-to-pdf", "resize-image"],
  }),
  conversion({
    from: "PNG",
    to: "JPG",
    description: "Turn PNG images into smaller JPG files.",
    intro: "Convert PNG images to JPG in bulk. JPG files are usually much smaller for photos and open in every app. Transparent areas are filled with a colour you choose, and the conversion runs on your device, with no upload.",
    metaDescription: "Convert PNG to JPG online for free, one image or a whole batch. Pick the quality and a background for transparent areas. Your images are never uploaded.",
    extraKeywords: ["png to jpeg", "change png to jpg", "png to jpg high quality"],
    features: ["Batch conversion with ZIP download", "Quality slider", "Background colour for transparent PNGs", "Runs in your browser"],
    faqs: [
      { q: "Why convert PNG to JPG?", a: "JPG compresses photos far better than PNG, so the same picture usually becomes a much smaller file. That helps with email attachments, upload limits and faster websites." },
      { q: "What happens to transparent parts of my PNG?", a: "JPG has no transparency, so transparent pixels are filled with the background colour you choose. White is the default." },
      { q: "Does converting PNG to JPG lose quality?", a: "JPG is a lossy format, so a little detail is lost. At 85–90% quality the difference is hard to see in photos; screenshots with sharp text are better kept as PNG." },
    ],
  }),
  conversion({
    from: "JPG",
    to: "PNG",
    description: "Convert JPG photos to lossless PNG.",
    intro: "Convert JPG or JPEG images to PNG in bulk, for apps and upload forms that ask for PNG or for editing without adding more compression. Everything happens on your device, so your photos are never uploaded.",
    metaDescription: "Convert JPG and JPEG images to PNG online for free, in bulk. PNG is lossless, so no extra quality is lost. No sign-up, and your photos stay on your device.",
    extraKeywords: ["jpeg to png", "change jpg to png", "jpg to png high quality"],
    features: ["Batch conversion with ZIP download", "Lossless PNG output", "Keeps the original dimensions", "Runs in your browser"],
    faqs: [
      { q: "Will converting JPG to PNG improve quality?", a: "No. PNG stores the image without further loss, but it can't bring back detail the JPG compression already removed. It stops the quality getting worse with each edit." },
      { q: "Why is my PNG bigger than the JPG?", a: "PNG is lossless, so photos take more space than in JPG. That is normal; use PNG when an app requires it or you plan to keep editing." },
      { q: "Can I make the background transparent?", a: "Converting doesn't remove a background. A JPG has no transparency, so the PNG keeps the same solid background as the original photo." },
    ],
  }),
  conversion({
    from: "WebP",
    to: "JPG",
    description: "Convert WebP images into JPG that opens anywhere.",
    intro: "Images saved from websites are often WebP, which some apps and upload forms still reject. Convert WebP to JPG in bulk so they open everywhere. The conversion runs in your browser and nothing is uploaded.",
    metaDescription: "Convert WebP to JPG online for free, in bulk. Turn images saved from websites into JPG files that open in any app. No upload: images stay on your device.",
    extraKeywords: ["webp to jpeg", "change webp to jpg", "open webp file as jpg"],
    features: ["Batch conversion with ZIP download", "Quality slider", "Background colour for transparent WebP", "Runs in your browser"],
    faqs: [
      { q: "Why do saved images download as WebP?", a: "Many websites serve WebP because it is smaller than JPG at the same quality. Your browser saves the file in the format the site sent." },
      { q: "How do I convert WebP to JPG?", a: "Add the WebP files here, keep JPG selected, choose the quality and press Convert. Download each JPG or all of them as a ZIP." },
      { q: "Is the JPG bigger than the WebP?", a: "Usually a little, because WebP compresses better. Lower the quality slider if you need a smaller file." },
    ],
  }),
  conversion({
    from: "WebP",
    to: "PNG",
    description: "Convert WebP to PNG and keep transparency.",
    intro: "Convert WebP images to PNG in bulk, keeping any transparent areas intact. PNG works in almost every editor and design tool. The images are converted on your device and never uploaded.",
    metaDescription: "Convert WebP to PNG online for free and keep transparency. Batch convert images saved from websites into PNG for any editor. Nothing is uploaded.",
    extraKeywords: ["webp to png transparent", "change webp to png"],
    features: ["Keeps transparency", "Lossless PNG output", "Batch conversion with ZIP download", "Runs in your browser"],
    faqs: [
      { q: "Does WebP to PNG keep transparency?", a: "Yes. PNG supports transparency, so transparent areas stay transparent unless you turn on the background fill." },
      { q: "Should I choose PNG or JPG?", a: "Pick PNG for logos, icons, screenshots and anything transparent. Pick JPG for photos where a smaller file matters more." },
      { q: "Are animated WebP files supported?", a: "Animated images are converted using their first frame, so the PNG is a still image." },
    ],
  }),
  conversion({
    from: "JPG",
    to: "WebP",
    description: "Make JPG photos smaller as WebP for the web.",
    intro: "Convert JPG photos to WebP to make them smaller for websites, blogs and online stores. Every modern browser displays WebP. Choose the quality and convert a whole batch on your device, with no upload.",
    metaDescription: "Convert JPG to WebP online for free to make images smaller for your website. Set the quality and batch convert. Your photos are never uploaded.",
    extraKeywords: ["jpeg to webp", "convert images to webp for website"],
    features: ["Smaller files for faster pages", "Quality slider", "Batch conversion with ZIP download", "Runs in your browser"],
    faqs: [
      { q: "How much smaller is WebP than JPG?", a: "WebP is often around 25–35% smaller than JPG at similar visual quality, though the saving depends on the photo." },
      { q: "Do all browsers support WebP?", a: "All current versions of Chrome, Edge, Firefox and Safari display WebP. Some older desktop apps may still need JPG." },
      { q: "Which quality should I use?", a: "75–85% is a good starting point for websites. Compare the result and go lower if the file is still too large." },
    ],
  }),
  conversion({
    from: "PNG",
    to: "WebP",
    description: "Shrink PNG images as WebP, with transparency.",
    intro: "Convert PNG images to WebP for much smaller files on your website while keeping transparency. Batch convert logos, screenshots and graphics in your browser; nothing is uploaded.",
    metaDescription: "Convert PNG to WebP online for free. Get much smaller images for your website while keeping transparency. Batch convert with no upload to a server.",
    extraKeywords: ["png to webp transparent", "convert png to webp for website"],
    features: ["Keeps transparency", "Quality slider", "Batch conversion with ZIP download", "Runs in your browser"],
    faqs: [
      { q: "Does PNG to WebP keep transparency?", a: "Yes. WebP supports transparency, so transparent areas stay transparent." },
      { q: "Why is WebP smaller than PNG?", a: "WebP uses more efficient compression. At the quality setting here it is lossy, which gives the biggest saving for photos and detailed graphics." },
      { q: "When should I keep PNG instead?", a: "Keep PNG when you need a lossless master file to edit later, or when the place you upload to doesn't accept WebP." },
    ],
  }),
  conversion({
    from: "SVG",
    to: "PNG",
    description: "Turn SVG vector graphics into PNG images.",
    intro: "Convert SVG logos, icons and illustrations to PNG so you can use them in documents, slides and apps that don't support vector files. Transparency is kept, and the SVG is converted on your device.",
    metaDescription: "Convert SVG to PNG online for free and keep the transparent background. Use logos and icons anywhere vectors aren't supported. Nothing is uploaded.",
    extraKeywords: ["svg to png transparent", "svg to image", "convert svg logo to png"],
    features: ["Keeps transparent backgrounds", "Batch conversion with ZIP download", "Uses the SVG's own dimensions", "Runs in your browser"],
    faqs: [
      { q: "What size will the PNG be?", a: "The PNG uses the width and height set in the SVG file. To make it larger, convert it and then use Resize Image, or edit the SVG's width and height first." },
      { q: "Is the background transparent?", a: "Yes, transparent areas in the SVG stay transparent in the PNG unless you turn on the background fill." },
      { q: "Why does my SVG look different?", a: "SVGs that load external fonts or images may render without them, because the file is drawn on its own in your browser." },
    ],
  }),
  conversion({
    from: "AVIF",
    to: "JPG",
    description: "Convert AVIF images into widely supported JPG.",
    intro: "AVIF images are small but still not accepted by many apps and upload forms. Convert AVIF to JPG in bulk so they open everywhere. Your browser decodes and converts the files on your device.",
    metaDescription: "Convert AVIF to JPG online for free, in bulk. Turn AVIF images into JPG files that open in any app or upload form. No upload: files stay on your device.",
    extraKeywords: ["avif to jpeg", "open avif file", "avif converter"],
    features: ["Batch conversion with ZIP download", "Quality slider", "Background colour for transparent AVIF", "Runs in your browser"],
    faqs: [
      { q: "What is an AVIF file?", a: "AVIF is a modern image format that makes files smaller than JPG. Websites use it more and more, but many apps can't open it yet." },
      { q: "Which browsers can convert AVIF?", a: "Conversion uses your browser's own decoder. Current Chrome, Edge, Firefox and Safari 16 or later can read AVIF." },
      { q: "Will the JPG be larger?", a: "Usually yes, because AVIF compresses very efficiently. Lower the quality slider if you need a smaller JPG." },
    ],
  }),
];

// ─────────────────────── Target-size pages ───────────────────────
// "Compress image to 100KB" style pages: the Compress Image workspace with its target size preset, and copy for the
// forms and uploads that ask for that size. Like CONVERSIONS, they are not listed as separate tools.

interface SizeSpec {
  kb: number;
  label: string;
  description: string;
  intro: string;
  metaDescription: string;
  extraKeywords: string[];
  faqs: ToolFaq[];
  /** Replaces the default <title> when it would exceed 40 characters. */
  seoTitle?: string;
}

function sizePage(spec: SizeSpec): ToolConfig {
  const slug = `compress-image-to-${spec.label.toLowerCase().replace(" ", "")}`;
  return {
    slug,
    title: `Compress Image to ${spec.label}`,
    category: "image",
    icon: ImageDown,
    badges: ["Batch"],
    description: spec.description,
    intro: spec.intro,
    seoTitle: spec.seoTitle ?? `Compress Image to ${spec.label} – Free, No Upload`,
    metaDescription: spec.metaDescription,
    accept: [...IMAGES, ...HEIC],
    acceptLabel: `${IMAGE_LABEL}, HEIC`,
    maxSizeMB: 50,
    multiple: true,
    keywords: [
      `compress image to ${spec.label.toLowerCase()}`,
      `compress jpg to ${spec.label.toLowerCase()}`,
      `reduce image size to ${spec.label.toLowerCase()}`,
      `resize image to ${spec.label.toLowerCase()}`,
      `photo size ${spec.label.toLowerCase()}`,
      ...spec.extraKeywords,
    ],
    steps: [
      "Add one or more images: JPG, PNG, WebP, GIF, BMP, AVIF or iPhone HEIC.",
      `The target is already set to ${spec.label}; change the format or dimensions if you need to.`,
      `Compress and download images under ${spec.label}, one by one or as a ZIP.`,
    ],
    features: [`Target size preset to ${spec.label}`, "Before-and-after comparison", "Optional maximum width and height", "Batch compression with ZIP download"],
    faqs: spec.faqs,
    related: ["compress-image", "resize-image", "crop-image"],
    variantOf: "compress-image",
    targetKb: spec.kb,
  };
}

export const SIZE_PAGES: ToolConfig[] = [
  sizePage({
    kb: 20,
    label: "20 KB",
    description: "Shrink signatures and small photos to under 20 KB.",
    intro: "Many online application forms ask for a scanned signature or thumb impression under 20 KB. Compress your image to 20 KB in one step: the target size is already set, and the image is compressed on your device, never uploaded.",
    metaDescription: "Compress an image or signature to 20 KB online for free. The target size is preset, so the result fits strict form limits. Your image is never uploaded.",
    extraKeywords: ["signature size 20kb", "compress signature to 20kb"],
    faqs: [
      { q: "How do I get a signature under 20 KB?", a: "Crop the scan or photo tightly around the signature first, then compress it here. A small, tightly cropped image reaches 20 KB without becoming blurry." },
      { q: "What if the image is still bigger than 20 KB?", a: "It is scaled down automatically until it fits, and the result shows its new size. For a sharper result, crop tightly first, or turn on Limit dimensions and pick a size such as 400 pixels yourself." },
      { q: "Which format should I choose?", a: "JPG is accepted almost everywhere and gets smallest for photos and scans. Keep the format the form asks for." },
    ],
  }),
  sizePage({
    kb: 50,
    label: "50 KB",
    description: "Compress passport-size photos to under 50 KB.",
    intro: "Exam, job and admission forms often require a passport-size photo under 50 KB. The target is already set to 50 KB, so you can compress the photo in one step. It is processed on your device and never uploaded.",
    metaDescription: "Compress a photo to 50 KB online for free, ideal for passport-size photos on exam and job forms. Batch compress with no upload: images stay on your device.",
    extraKeywords: ["passport size photo 50kb", "compress photo for online form"],
    faqs: [
      { q: "How do I reduce a passport photo to 50 KB?", a: "Add the photo and press Compress. The tool keeps compressing until the file is under 50 KB. If the form also gives pixel dimensions, crop or resize to those first." },
      { q: "Will the photo still look clear?", a: "At passport-photo dimensions, 50 KB is enough for a clear face. Use the before-and-after slider to check before downloading." },
      { q: "Is it safe to compress ID and passport photos here?", a: "Yes. The photo is compressed inside your browser and never sent to a server, so nobody else sees it." },
    ],
  }),
  sizePage({
    kb: 100,
    label: "100 KB",
    seoTitle: "Compress Image to 100KB – Free, No Upload",
    description: "Compress photos to under 100 KB for forms and job portals.",
    intro: "100 KB is one of the most common upload limits on job portals, visa and ID applications and online forms. Compress your image to 100 KB in one step, with a before-and-after preview. Images are processed on your device, never uploaded.",
    metaDescription: "Compress an image to 100 KB online for free. Meet job portal, visa and form upload limits with a preset target size. No sign-up, and no upload to a server.",
    extraKeywords: ["compress image to 100kb online", "image size reducer 100kb"],
    faqs: [
      { q: "How do I compress an image to 100 KB?", a: "Add the image and press Compress. The target is set to 100 KB, so the tool finds a quality that fits and shows the before-and-after result." },
      { q: "Can I compress a 5 MB photo to 100 KB?", a: "Yes. When lowering the quality is not enough, the photo is also scaled down automatically until it fits under 100 KB, and the result shows its new size. A typical phone photo ends up around 1,500 pixels wide." },
      { q: "Can I convert to JPG while compressing?", a: "Yes. Choose JPG, PNG or WebP as the output format. JPG or WebP reach 100 KB much more easily than PNG for photos." },
    ],
  }),
  sizePage({
    kb: 200,
    label: "200 KB",
    seoTitle: "Compress Image to 200KB – Free, No Upload",
    description: "Reduce images to under 200 KB for profiles and listings.",
    intro: "Compress images to 200 KB for profile pictures, marketplace listings, documents and forms with a 200 KB limit. The target size is preset and the before-and-after slider shows the result. Images never leave your device.",
    metaDescription: "Compress images to 200 KB online for free: profile photos, listings and forms with a 200 KB limit. Preset target size, batch support and no upload.",
    extraKeywords: ["reduce photo size to 200kb", "compress jpeg to 200kb"],
    faqs: [
      { q: "How do I reduce an image to 200 KB?", a: "Add it and press Compress; the 200 KB target is already set. Download the result, or all images as a ZIP." },
      { q: "Is 200 KB good quality?", a: "For most photos shown on screen, 200 KB at around 1600 pixels wide looks sharp. Compare it with the original using the slider before you download." },
      { q: "Can I compress several photos to 200 KB at once?", a: "Yes. Add as many images as you need; each is compressed to the target and you can download them together." },
    ],
  }),
  sizePage({
    kb: 500,
    label: "500 KB",
    seoTitle: "Compress Image to 500KB – Free, No Upload",
    description: "Compress photos to under 500 KB for websites and email.",
    intro: "500 KB keeps photos sharp while making them light enough for websites, blogs, online stores and email. Compress images to 500 KB with a preset target and compare the result before downloading. Nothing is uploaded.",
    metaDescription: "Compress images to 500 KB online for free. Keep photos sharp but light for websites, blogs and email. Preset target size, batch support and no upload.",
    extraKeywords: ["compress image for website", "reduce image size for email"],
    faqs: [
      { q: "Why compress website images to 500 KB or less?", a: "Smaller images make pages load faster, especially on phones. For extra savings on a website, choose WebP as the output format." },
      { q: "Will 500 KB reduce quality?", a: "Usually very little. Most photos can be compressed to 500 KB with no visible difference at normal viewing size." },
      { q: "Should I resize as well?", a: "If the photo is wider than about 2000 pixels, set a maximum width too. It keeps the photo sharper at the same file size." },
    ],
  }),
  sizePage({
    kb: 1024,
    label: "1 MB",
    description: "Get photos under 1 MB for uploads and attachments.",
    intro: "Many upload forms and apps cap images at 1 MB. Compress large photos to under 1 MB with almost no visible change, one at a time or in a batch. Compression runs in your browser, so photos stay on your device.",
    metaDescription: "Compress images to under 1 MB online for free with almost no visible quality loss. Fix 'file too large' upload errors. Batch support, no upload.",
    extraKeywords: ["compress image under 1mb", "reduce photo size to 1mb"],
    faqs: [
      { q: "How do I make a photo smaller than 1 MB?", a: "Add it and press Compress; the 1 MB target is preset. Phone photos of 3–6 MB usually fit under 1 MB with no visible difference." },
      { q: "Why does a site say my file is too large?", a: "Many sites limit uploads to 1 MB or less to save storage and bandwidth. Compressing the photo to the limit fixes the error without changing what it shows." },
      { q: "Can I keep PNG format?", a: "Yes, but PNG photos compress far less than JPG or WebP. For photos, switching to JPG makes the 1 MB target easy to reach." },
    ],
  }),
];

/** Per-page copy that replaces the shared template; `keywords` are added to the template's. */
type PdfSizeOverrides = Partial<Pick<ToolConfig, "seoTitle" | "metaDescription" | "keywords" | "steps" | "features" | "related">>;

function pdfSizePage(kb: number, label: string, use: string, faqs: ToolFaq[], overrides: PdfSizeOverrides = {}): ToolConfig {
  const { keywords = [], ...rest } = overrides;
  const base: ToolConfig = {
    slug: `compress-pdf-to-${label.toLowerCase().replace(" ", "")}`,
    title: `Compress PDF to ${label}`,
    category: "document",
    icon: FileDown,
    badges: ["Batch"],
    description: `Shrink PDFs to under ${label} for ${use}.`,
    intro: `Compress a PDF to ${label} for ${use}. The target is already set: each PDF is compressed only as much as needed to fit, starting at the best quality. Files are processed on your device and never uploaded.`,
    seoTitle: `Compress PDF to ${label} – Free, No Upload`,
    metaDescription: `Compress a PDF to ${label} for free, for ${use}. Each PDF is shrunk only as much as needed, with no sign-up and no upload.`,
    accept: PDF,
    acceptLabel: "PDF",
    maxSizeMB: 200,
    multiple: true,
    keywords: [`compress pdf to ${label.toLowerCase()}`, `reduce pdf size to ${label.toLowerCase()}`, `pdf to ${label.toLowerCase()}`, `compress pdf under ${label.toLowerCase()}`, `compress pdf to ${label.toLowerCase().replace(" ", "")} online`],
    steps: ["Add one or more PDFs.", `The target is already set to ${label}; change it if you need to.`, `Compress and download PDFs under ${label}.`],
    features: [`Target preset to ${label}`, "Starts at the best quality that fits", "Several PDFs at once", "No upload: runs on your device"],
    faqs,
    related: ["compress-pdf", "split-pdf", "merge-pdf"],
    variantOf: "file-compressor",
    targetKb: kb,
  };
  return { ...base, ...rest, keywords: [...base.keywords, ...keywords] };
}

export const PDF_SIZE_PAGES: ToolConfig[] = [
  pdfSizePage(100, "100 KB", "online forms and job applications", [
    { q: "How do I compress a PDF to 100 KB?", a: "Add the PDF and press Compress; the 100 KB target is already set. The tool lowers the page resolution only as far as needed and shows the size before and after." },
    { q: "Can a long PDF fit in 100 KB?", a: "One- or two-page scans usually fit. For longer documents, remove pages you don't need with Split PDF first, or pick a larger target if the form allows it." },
  ]),
  pdfSizePage(200, "200 KB", "admission forms and document portals", [
    { q: "How do I reduce a PDF to 200 KB?", a: "Add the PDF and press Compress; the 200 KB target is preset. Several pages of a scanned document usually fit at a clearly readable quality." },
    { q: "Will the text still be readable?", a: "Yes. The tool starts at high quality and only lowers it as far as needed. Pages become images, so text can't be selected afterwards." },
  ]),
  pdfSizePage(
    500,
    "500 KB",
    "email and government portals",
    [
      { q: "How do I make a PDF smaller than 500 KB?", a: "Add it and press Compress; 500 KB is already selected. Most scanned documents of a few pages fit with little visible change." },
      { q: "How do I reduce a PDF file size under 500 KB if it is 5 MB or more?", a: "Add it as it is. The compressor lowers the page resolution step by step until the PDF fits under 500 KB, and shows the size before and after. Each PDF can be up to 200 MB." },
      { q: "What if my PDF won't go under 500 KB?", a: "You get the smallest readable version and a note that it missed the target. Remove pages you don't need with Split PDF and compress again, or pick a larger target if the portal allows it." },
      { q: "Can I compress several PDFs to 500 KB at once?", a: "Yes. Add all of them and each one is compressed to fit under 500 KB. Download them one by one or together as a ZIP. Files already under 500 KB are kept unchanged." },
      { q: "Is the result still a normal PDF?", a: "Yes. It opens in any PDF reader and upload form. To reach the size, pages are saved as images, so their text can't be selected or searched afterwards; keep your original if you need that." },
      { q: "Why not just zip the PDF?", a: "Zipping barely shrinks a PDF, and many portals don't accept ZIP files. Compressing the PDF itself keeps it a normal PDF that opens anywhere." },
    ],
    {
      seoTitle: "Compress PDF to 500KB – Free, No Upload",
      metaDescription: "Compress PDF to 500 KB online for free. This PDF compressor gets scans and documents under 500 KB for email and portals, several at once, with no upload.",
      keywords: ["pdf compressor 500 kb", "500 kb pdf", "pdf 500kb", "reduce pdf file size under 500kb", "500kb pdf converter", "compress pdf 500kb"],
      steps: ["Add one or more PDFs, up to 200 MB each.", "The target is already set to 500 KB; pick another preset or type any size in KB if you need to.", "Compress, check the new size, and download each PDF under 500 KB or all of them as a ZIP."],
      features: ["Target preset to 500 KB, or any size in KB", "Starts at the best quality that fits", "Several PDFs at once, with ZIP download", "Files already under 500 KB are kept unchanged"],
      related: ["compress-pdf", "compress-pdf-to-1mb", "compress-pdf-to-200kb", "split-pdf", "file-compressor", "merge-pdf"],
    },
  ),
  pdfSizePage(1024, "1 MB", "email attachments and uploads", [
    { q: "How do I compress a PDF to under 1 MB?", a: "Add it and press Compress; the 1 MB target is preset. Large scans and photo-heavy PDFs usually fit with almost no visible difference." },
    { q: "My PDF is already under 1 MB. What happens?", a: "Files already under the target are returned unchanged, so you never get a worse copy of a file that already fits." },
  ]),
];

/** Every /tools page: the tools themselves plus the conversion and target-size pages that reuse one of them. */
export const TOOL_PAGES: ToolConfig[] = [...TOOLS, ...CONVERSIONS, ...SIZE_PAGES, ...PDF_SIZE_PAGES];

export const TOOL_MAP: Record<string, ToolConfig> = Object.fromEntries(TOOL_PAGES.map((t) => [t.slug, t]));

export function getTool(slug: string): ToolConfig | undefined {
  return TOOL_MAP[slug];
}

export function getCategory(id: string): CategoryConfig | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function toolsInCategory(category: ToolCategory): ToolConfig[] {
  return TOOLS.filter((t) => t.category === category);
}

export function relatedTools(tool: ToolConfig, limit = 6): ToolConfig[] {
  const explicit = tool.related.map(getTool).filter((t): t is ToolConfig => Boolean(t));
  const sameCategory = toolsInCategory(tool.category).filter((t) => t.slug !== tool.slug && !tool.related.includes(t.slug));
  return [...explicit, ...sameCategory].slice(0, limit);
}

export const POPULAR_TOOLS = ["file-compressor", "compress-image", "merge-pdf", "sign-pdf", "qr-code", "images-to-pdf"];

export const SITE = {
  name: "Devcipator Tools",
  shortName: "Devcipator",
  /** Publisher name used in structured data. */
  organization: "Devcipator",
  organizationUrl: "https://www.devcipator.com/",
  /** Public contact address, as published in the company site's own structured data. */
  email: "admin@devcipator.com",
  /** Official company profiles, the same list devcipator.com publishes as its sameAs. Used for Organization.sameAs and the footer. */
  profiles: [
    { name: "LinkedIn", url: "https://www.linkedin.com/company/devcipator/" },
    { name: "YouTube", url: "https://www.youtube.com/@devcipator" },
    { name: "Instagram", url: "https://www.instagram.com/devcipator/" },
    { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61583276521391" },
  ],
  logo: "/devcipator-logo.png",
  description: "Free, private, in-browser tools for PDFs, images, audio and everyday tasks. Files never leave your device.",
  /** Meta keywords for pages without their own (home, privacy, terms). */
  keywords: [
    "free online tools",
    "online pdf tools",
    "image tools online",
    "audio tools online",
    "merge pdf",
    "compress image",
    "audio cutter",
    "qr code generator",
    "no upload file tools",
    "private browser tools",
  ],
  // The public domain. Vercel builds point canonicals here rather than at the *.vercel.app host, which redirects to it.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL ? "https://tools.devcipator.com" : "http://localhost:3000"),
  /** Sitemap lastModified dates. Bump `content` when tool or category copy changes, `legal` when privacy or terms change. */
  updated: { content: "2026-11-28", legal: "2026-10-24" },
};

/** <title> and description for the fixed pages. Titles of pages other than home get the layout's “| Devcipator Tools” suffix. */
export const PAGE_SEO = {
  home: {
    title: "Free PDF, Image & Audio Tools – No Upload | Devcipator Tools",
    description: `${TOOLS.length} free online tools to merge and compress PDFs, convert images, cut audio and make QR codes. Everything runs in your browser, so files stay on your device.`,
  },
  privacy: {
    title: "Privacy Policy",
    description: "How Devcipator Tools protects your privacy: files are processed in your browser and never uploaded, stored or logged. Only theme and recent tools are saved.",
  },
  terms: {
    title: "Terms of Use",
    description: "The terms for using Devcipator Tools, the free in-browser PDF, image, audio and utility tools: your content, acceptable use, and the no-warranty clause.",
  },
  guides: {
    title: "Guides: PDF and Image How-Tos",
    description: "Practical guides to compressing, merging and signing PDFs and choosing image formats, each with a free tool that works in your browser without uploads.",
  },
  about: {
    title: "About Devcipator Tools",
    description: `Devcipator Tools is a free set of ${TOOLS.length} PDF, image, audio and utility tools by Devcipator. Every tool runs in your browser, so files are never uploaded.`,
  },
};

/** Shown on the home page and marked up as its FAQPage. Keep the answers to facts the code supports. */
export const HOME_FAQS: ToolFaq[] = [
  {
    q: "What is Devcipator Tools?",
    a: `Devcipator Tools is a free collection of ${TOOLS.length} online tools for PDFs, images, audio and everyday tasks, made by Devcipator. You can merge, split and sign PDFs, compress and convert images, cut and join audio, and make QR codes and barcodes, all in your web browser.`,
  },
  {
    q: "Are my files uploaded to a server?",
    a: "No. Every tool processes files inside your browser using Web APIs, Web Workers and WebAssembly. Your files are never uploaded, stored or seen by anyone else, and closing the tab discards them.",
  },
  {
    q: "Do I need to sign up or pay?",
    a: "No. All tools are free to use with no account, no sign-up and no watermark added to your files.",
  },
  {
    q: "Which file formats are supported?",
    a: `PDF tools work with PDF files. Image tools accept ${IMAGE_LABEL}. Audio tools accept ${AUDIO_LABEL} and other formats your browser can decode, and export MP3 or WAV.`,
  },
  {
    q: "How do I compress a file to 100 KB?",
    a: "Open the File Compressor, add your PDF or photo and keep 100 KB selected, then press Compress. It works for PDFs, JPG, PNG, WebP and iPhone HEIC photos, and you can pick other sizes such as 20 KB, 50 KB, 200 KB or 1 MB.",
  },
  {
    q: "Does it work on my phone?",
    a: "Yes. The tools run in any modern browser on desktop, tablet or phone. Very large files are limited by your device's memory, because the work happens on the device itself.",
  },
];

/** A tool's own FAQs followed by the questions every tool page answers. */
export function toolFaqs(tool: ToolConfig): ToolFaq[] {
  const handlesFiles = tool.accept.length > 0 && tool.slug !== "qr-code";
  return [
    ...tool.faqs,
    handlesFiles
      ? {
          q: "Are my files uploaded to a server?",
          a: `No. ${tool.title} runs entirely in your browser, so your files stay on your device. Nothing is uploaded, stored or seen by anyone else.`,
        }
      : {
          q: "Is anything I enter sent to a server?",
          a: `No. ${tool.title} runs entirely in your browser, so the text and details you enter never leave your device.`,
        },
    { q: `Is ${tool.title} free?`, a: "Yes. It is completely free, with no sign-up and no watermarks." },
  ];
}
