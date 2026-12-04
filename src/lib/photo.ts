import type { FrameId } from "@/lib/dances";

const SIZES: Record<FrameId, { w: number; h: number }> = {
  "9:16": { w: 720, h: 1280 },
  "1:1": { w: 960, h: 960 },
  "16:9": { w: 1280, h: 720 },
};

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer esa foto. Prueba con JPG o PNG."));
    };
    image.src = url;
  });
}

export async function photoToDataUrl(file: File, frame: FrameId): Promise<string> {
  const image = await loadImage(file);
  const { w, h } = SIZES[frame];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo preparar la foto.");
  ctx.fillStyle = "#090909";
  ctx.fillRect(0, 0, w, h);
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const dw = image.naturalWidth * scale;
  const dh = image.naturalHeight * scale;
  ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return canvas.toDataURL("image/jpeg", 0.84);
}
