import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Longest side of an uploaded photo, in pixels. */
export const MAX_SIDE = 1280;
/** Target file size: 400 KB (the server rejects anything over 1 MB). */
export const MAX_BYTES = 400 * 1024;
/**
 * Photos are decoded at most this big. A 50 MP photo decoded at full size needs ~200 MB of memory
 * and can crash the app; 2560 px leaves plenty of detail for the 1280 px result.
 */
const DECODE_LIMIT = 2560;
/** JPEG qualities to try, best first, until the file fits within MAX_BYTES. */
const QUALITIES = [0.7, 0.5, 0.3];

export type PreparedPhoto = { uri: string; width: number; height: number; bytes: number };

/** The resize needed to fit MAX_SIDE (one side given, so the aspect ratio is kept), or null. */
export function targetSize(
  width: number,
  height: number,
): { width: number } | { height: number } | null {
  if (Math.max(width, height) <= MAX_SIDE) {
    return null;
  }
  return width >= height ? { width: MAX_SIDE } : { height: MAX_SIDE };
}

/**
 * Turns a picked photo into an upload-ready JPEG in the app's cache: upright (the image loader
 * applies the camera's orientation tag), longest side ≤ 1280 px, ≤ 400 KB.
 */
export async function preparePhoto(uri: string): Promise<PreparedPhoto> {
  const decoded = await ImageManipulator.manipulate(uri, {
    maxWidth: DECODE_LIMIT,
    maxHeight: DECODE_LIMIT,
  }).renderAsync();
  const size = targetSize(decoded.width, decoded.height);
  const image = size
    ? await ImageManipulator.manipulate(decoded).resize(size).renderAsync()
    : decoded;
  try {
    let result: PreparedPhoto | null = null;
    for (const compress of QUALITIES) {
      if (result) {
        new File(result.uri).delete(); // too big: replace it with a smaller save
      }
      const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress });
      result = {
        uri: saved.uri,
        width: saved.width,
        height: saved.height,
        bytes: new File(saved.uri).size,
      };
      if (result.bytes <= MAX_BYTES) {
        break;
      }
    }
    return result!;
  } finally {
    // Free the decoded pixels now instead of waiting for garbage collection.
    image.release();
    if (image !== decoded) {
      decoded.release();
    }
  }
}
