import { randomUUID } from 'expo-crypto';
import { File } from 'expo-file-system';

import { supabase } from '../../lib/supabase';

/** Public photo buckets (Task 4): anyone can view by link; only the owner can write. */
export type PhotoBucket = 'car-photos' | 'avatars';

const UPLOAD_FAILED = 'Photo upload failed. Check your connection and try again';

/**
 * Uploads a prepared JPEG (see preparePhoto) into the user's own folder under a random name and
 * returns its storage path, `<userId>/<uuid>.jpg`. Throws a friendly message on failure; the local
 * copy is kept then, so the caller can retry, and deleted after a successful upload.
 */
export async function uploadPhoto(
  bucket: PhotoBucket,
  userId: string,
  localUri: string,
): Promise<string> {
  const path = `${userId}/${randomUUID()}.jpg`;
  const file = new File(localUri);
  let failed = false;
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, await file.arrayBuffer(), { contentType: 'image/jpeg', upsert: false });
    failed = Boolean(error);
  } catch {
    failed = true;
  }
  if (failed) {
    throw new Error(UPLOAD_FAILED);
  }
  try {
    file.delete();
  } catch {
    // The cache is cleared by the system eventually.
  }
  return path;
}

/** Deletes one stored photo. Throws if the server refuses. */
export async function deletePhoto(bucket: PhotoBucket, path: string): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) {
    throw new Error('Could not delete the photo');
  }
}

/** Link anyone can open (the buckets are public; file names are unguessable). */
export function publicPhotoUrl(bucket: PhotoBucket, path: string): string {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/**
 * One photo per car or profile: uploads the new photo, lets `attach` save its path (e.g. on the
 * car row), and only then deletes the old file. If saving fails, the new upload is removed and the
 * old photo stays as it was. Returns the new path.
 */
export async function replacePhoto(
  bucket: PhotoBucket,
  userId: string,
  localUri: string,
  oldPath: string | null,
  attach: (newPath: string) => Promise<void>,
): Promise<string> {
  const newPath = await uploadPhoto(bucket, userId, localUri);
  try {
    await attach(newPath);
  } catch (e) {
    await deletePhoto(bucket, newPath).catch(() => {});
    throw e;
  }
  if (oldPath && oldPath !== newPath) {
    // Best effort: a leftover file only costs storage.
    await deletePhoto(bucket, oldPath).catch(() => {});
  }
  return newPath;
}
