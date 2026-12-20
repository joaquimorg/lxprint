import { BitmapData } from "./bitmap.js";

// LX printers have a fixed 384-dot head. Anything else is scaled or centered.
const LX_WIDTH = 384;

// The ONE place that turns the editor bitmap into what gets printed. Both the
// print button and the black-and-white preview call this.
export function normalizeForPrinter(img, driverName) {
  if (!img) return img;
  if (driverName !== "lx") return img;
  if (img.width === LX_WIDTH) return img;

  const src = document.createElement("canvas");
  src.width = img.width;
  src.height = img.height;
  const srcCtx = src.getContext("2d");
  if (!srcCtx) return img;
  srcCtx.putImageData(img, 0, 0);

  const out = document.createElement("canvas");
  const outCtx = out.getContext("2d");
  if (!outCtx) return img;
  if (img.width > LX_WIDTH) {
    const scale = LX_WIDTH / img.width;
    out.width = LX_WIDTH;
    out.height = Math.max(1, Math.round(img.height * scale));
    outCtx.drawImage(src, 0, 0, out.width, out.height);
  } else {
    out.width = LX_WIDTH;
    out.height = img.height;
    outCtx.fillStyle = "#ffffff";
    outCtx.fillRect(0, 0, out.width, out.height);
    outCtx.drawImage(src, Math.floor((LX_WIDTH - img.width) / 2), 0);
  }
  return outCtx.getImageData(0, 0, out.width, out.height);
}

// Paints exactly the 1-bit data the printer will receive (BitmapData is the
// same class print() uses), so the preview cannot drift from the print.
export function renderPreviewCanvas(img, driverName = "lx") {
  const prepared = normalizeForPrinter(img, driverName);
  const bits = new BitmapData(prepared).bitmap;
  const w = prepared.width;
  const h = prepared.height;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const out = ctx.createImageData(w, h);
  const bytesPerRow = w / 8;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const byte = bits[y * bytesPerRow + (x >> 3)];
      const black = (byte >> (7 - (x & 7))) & 1;
      const p = (y * w + x) * 4;
      const v = black ? 0 : 255;
      out.data[p] = v;
      out.data[p + 1] = v;
      out.data[p + 2] = v;
      out.data[p + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas;
}
