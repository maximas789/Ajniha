/**
 * Make a photograph ready to send, in the browser, before it is uploaded.
 *
 * Three problems, one re-encode:
 *
 * - **Size.** A phone photograph is often larger than the host will accept in
 *   one request, so it could never have arrived as it was.
 * - **Location.** A phone writes the GPS position into the file, which for a
 *   drone on a kitchen table is the pilot's home address. Drawing the picture
 *   and encoding it again leaves all of that behind.
 * - **Orientation.** The rotation flag is applied to the pixels, so no viewer
 *   can show the airframe on its side.
 *
 * **A courtesy, not a control.** A picture this cannot decode is returned
 * untouched and the server judges it as it always has.
 */

/** Long edge, in pixels. A serial plate stays legible; the file stays small. */
export const MAX_EDGE_PX = 2560;

/** Tried in order until one fits. Ordinary photographs stop at the first. */
const ATTEMPTS = [
  { edge: MAX_EDGE_PX, quality: 0.88 },
  { edge: MAX_EDGE_PX, quality: 0.75 },
  { edge: 1920, quality: 0.75 },
  { edge: 1280, quality: 0.7 },
] as const;

/** Scale to fit a square of `edge`. Never enlarges, and never reaches zero. */
export function fitWithin(
  width: number,
  height: number,
  edge: number,
): { width: number; height: number } {
  const scale = Math.min(1, edge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export async function prepareImage(file: File, maxBytes: number): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file;
  }

  try {
    for (const { edge, quality } of ATTEMPTS) {
      const size = fitWithin(bitmap.width, bitmap.height, edge);
      const canvas = document.createElement("canvas");
      canvas.width = size.width;
      canvas.height = size.height;
      const context = canvas.getContext("2d");
      if (!context) return file;

      // JPEG has no transparency; without this a cut-out PNG turns black.
      context.fillStyle = "#fff";
      context.fillRect(0, 0, size.width, size.height);
      context.drawImage(bitmap, 0, 0, size.width, size.height);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (!blob) return file;
      if (blob.size <= maxBytes) {
        return new File([blob], "photo.jpg", { type: "image/jpeg" });
      }
    }
    return file;
  } finally {
    bitmap.close();
  }
}
