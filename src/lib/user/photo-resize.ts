// Her photos are made smaller in the browser before they are kept (docs/specs/notes.md): at most 1600 px on the
// longest side, as WebP, so each is a few hundred KB and well under Storage's 2 MB limit (storage.rules).

export const MAX_PHOTO_SIDE = 1600;
const WEBP_QUALITY = 0.82;

export interface ResizedPhoto {
  blob: Blob;
  width: number;
  height: number;
}

/** The size a photo is kept at: the longest side at most 1600 px, the same shape, whole pixels. */
export function fitWithin(width: number, height: number, max = MAX_PHOTO_SIDE): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Decodes a picked photo (turned upright as the camera took it), draws it at its kept size and encodes it as
 * WebP. Rejects a file the browser cannot read, or a browser that cannot write WebP.
 */
export async function resizePhoto(file: Blob): Promise<ResizedPhoto> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('no 2d canvas');
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY));
    // A browser without a WebP encoder gives PNG instead, which Storage would refuse.
    if (!blob || blob.type !== 'image/webp') throw new Error('this browser cannot write WebP');
    return { blob, width, height };
  } finally {
    bitmap.close();
  }
}
