/**
 * Client-side image compression for mobile bouquet uploads.
 * Resizes via <canvas> and outputs a compact WebP/JPEG data URL well below
 * the Worker's 250 KB limit (typically ~40–80 KB).
 */

const MAX_DATA_URL_CHARS = 240_000;

export interface CompressedImage {
  dataUrl: string;
  sizeKb: number;
  mimeType: string;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read that image file."));
    };
    img.src = objectUrl;
  });
}

function encodeCanvas(
  img: HTMLImageElement,
  maxWidth: number,
  quality: number,
  mimeType: string,
): string {
  const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas image compression is unavailable in this browser.");
  }

  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL(mimeType, quality);
}

export async function compressImageFile(
  file: File,
  options: { maxWidth?: number; quality?: number } = {},
): Promise<CompressedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file.");
  }

  const img = await loadImage(file);
  const attempts: Array<{ maxWidth: number; quality: number }> = [
    { maxWidth: options.maxWidth ?? 720, quality: options.quality ?? 0.78 },
    { maxWidth: 600, quality: 0.66 },
    { maxWidth: 480, quality: 0.56 },
  ];

  // Prefer WebP when the browser supports encoding it; otherwise JPEG.
  for (const attempt of attempts) {
    let dataUrl = encodeCanvas(img, attempt.maxWidth, attempt.quality, "image/webp");
    let mimeType = "image/webp";
    if (!dataUrl.startsWith("data:image/webp;")) {
      dataUrl = encodeCanvas(img, attempt.maxWidth, attempt.quality, "image/jpeg");
      mimeType = "image/jpeg";
    }
    if (dataUrl.length <= MAX_DATA_URL_CHARS) {
      return {
        dataUrl,
        sizeKb: Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)),
        mimeType,
      };
    }
  }

  throw new Error("Photo is still too large after compressing. Try cropping or picking another image.");
}
