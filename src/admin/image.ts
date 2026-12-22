/** Where an image is shown decides how many pixels it needs. */
export interface ImageSpec {
  /** Longest edge after resizing. */
  maxEdge: number;
  /** Below this width the image looks blurry on sharp (retina) displays. */
  minWidth: number;
}

export const HERO_IMAGE: ImageSpec = { maxEdge: 2560, minWidth: 1920 };
export const CARD_IMAGE: ImageSpec = { maxEdge: 1200, minWidth: 1000 };

const QUALITY = 0.82;

/** Scales down to maxEdge, keeping the aspect ratio. Never scales up. */
export function fitWithin(width: number, height: number, maxEdge: number) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));

/** Resizes and compresses a photo in the browser before it is uploaded. */
export async function prepareImage(file: File, spec: ImageSpec): Promise<Blob> {
  // A canvas would drop the animation of a GIF.
  if (file.type === "image/gif") return file;

  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  try {
    const size = fitWithin(bitmap.width, bitmap.height, spec.maxEdge);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas nicht verfügbar");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, size.width, size.height);

    let result = await encode(canvas, "image/webp");
    if (result?.type !== "image/webp") {
      // Safari cannot encode WebP and returns PNG instead. JPEG has no
      // transparency, so put white behind the image.
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, size.width, size.height);
      result = await encode(canvas, "image/jpeg");
    }
    if (!result) throw new Error("Bild konnte nicht umgewandelt werden");

    // Already small and well compressed: keep the original untouched.
    const resized = size.width !== bitmap.width;
    return !resized && file.size <= result.size ? file : result;
  } finally {
    bitmap.close();
  }
}
