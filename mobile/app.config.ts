import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * OVERTAKE app configuration (Expo dynamic config).
 *
 * Expo CLI loads `.env` files before evaluating this file, so `process.env.EXPO_PUBLIC_*`
 * values are available here (for config plugins that need them) and are inlined into app code
 * at bundle time. Only `EXPO_PUBLIC_*` values may ever reach the app; secrets never belong here.
 *
 * The Android package is temporary (`com.overtake.dev`); the final app ID must be chosen
 * before the first Google Play upload.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'OVERTAKE',
  slug: 'overtake',
  owner: 'lucius.proj3cts',
  version: '1.0.0',
  scheme: 'overtake',
  platforms: ['android'],
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  android: {
    package: 'com.overtake.dev',
    // Keep app data (including the saved sign-in) out of Google backups. Users sign in again on a
    // new phone; their trips, cars and profile live on the server.
    allowBackup: false,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // Photos come through Android's system photo picker, which needs no media permission. Google
    // Play only allows broad photo/video access for apps whose core purpose needs it, so block it
    // in case a library adds it. (Storage permissions capped at Android 12 stay for old phones.)
    blockedPermissions: [
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_MEDIA_VIDEO',
      'android.permission.READ_MEDIA_AUDIO',
      'android.permission.READ_MEDIA_VISUAL_USER_SELECTED',
    ],
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-sqlite',
    [
      'expo-image-picker',
      {
        cameraPermission: 'Allow OVERTAKE to use your camera to add a photo of your car.',
        // Photos only, never video: no microphone permission.
        microphonePermission: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    ...config.extra,
    eas: {
      // EAS project @lucius.proj3cts/overtake (not a secret; it ships inside every build).
      projectId: '5e56553c-398c-4c0c-8f52-463f27f16260',
    },
  },
});
