// Client-side image normalization:
// 1. Applies EXIF orientation so phone photos taken sideways/upside-down are baked upright.
// 2. Resizes oversized phone camera photos (max 1200px on longest side) for fast mobile uploads.
// 3. Converts HEIC/odd camera formats decoded by the browser into clean JPEG (or PNG if PNG).

export type NormalizedImage = {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
};

const MAX_DIMENSION = 1200;

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), mime, quality));
}

function loadHtmlImage(file: File): Promise<{ img: HTMLImageElement; url: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image. Try a JPG or PNG photo."));
    };
    img.src = url;
  });
}

export async function normalizeImageForUpload(inputFile: File): Promise<NormalizedImage> {
  let source: CanvasImageSource | null = null;
  let origW = 0;
  let origH = 0;
  let cleanup: () => void = () => {};

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(inputFile, { imageOrientation: "from-image" });
      source = bitmap;
      origW = bitmap.width;
      origH = bitmap.height;
      cleanup = () => bitmap.close();
    } catch {
      // Fallback below
    }
  }

  if (!source) {
    const { img, url } = await loadHtmlImage(inputFile);
    source = img;
    origW = img.naturalWidth || img.width;
    origH = img.naturalHeight || img.height;
    cleanup = () => URL.revokeObjectURL(url);
  }

  try {
    if (!origW || !origH) {
      throw new Error("Could not read image dimensions.");
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(origW, origH));
    const width = Math.max(1, Math.round(origW * scale));
    const height = Math.max(1, Math.round(origH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Your browser could not prepare the image.");
    }

    const keepPng = inputFile.type === "image/png";
    if (!keepPng) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(source, 0, 0, width, height);

    const outMime = keepPng ? "image/png" : "image/jpeg";
    const outExt = keepPng ? "png" : "jpg";
    const blob = await canvasToBlob(canvas, outMime, keepPng ? 1 : 0.86);

    if (!blob) {
      throw new Error("Could not prepare image for upload.");
    }

    const baseName = inputFile.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "doorable";
    const file = new File([blob], `${baseName}.${outExt}`, { type: outMime });
    const previewUrl = URL.createObjectURL(blob);

    return { file, previewUrl, width, height };
  } finally {
    cleanup();
  }
}
