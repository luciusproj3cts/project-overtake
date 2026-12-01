import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerResult,
} from 'expo-image-picker';

// Full quality here: preparePhoto compresses once, at the end, instead of twice.
const OPTIONS = { mediaTypes: ['images' as const], quality: 1 };

/**
 * Lets the user take or choose one photo. Returns its local URI, or null if they backed out or
 * refused the camera. The gallery uses Android's system photo picker, which needs no permission;
 * the camera asks first ("to add a photo of your car", app.config.ts).
 */
export async function pickPhoto(source: 'camera' | 'library'): Promise<string | null> {
  let result: ImagePickerResult;
  if (source === 'camera') {
    const permission = await requestCameraPermissionsAsync();
    if (!permission.granted) {
      return null;
    }
    result = await launchCameraAsync(OPTIONS);
  } else {
    result = await launchImageLibraryAsync(OPTIONS);
  }
  if (result.canceled || !result.assets?.length) {
    return null;
  }
  return result.assets[0].uri;
}
