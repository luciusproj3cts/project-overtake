import { useFonts } from 'expo-font';

import { fontFamily } from './tokens';

/**
 * Font files bundled with the app, keyed by the family names used in `tokens.ts`.
 * Loaded at runtime (not embedded by the expo-font config plugin), so adding or swapping a font
 * needs no new native build.
 */
const fontAssets = {
  [fontFamily.display]: require('../../assets/fonts/ArchivoBlack-Regular.ttf'),
  [fontFamily.mono]: require('../../assets/fonts/SpaceMono-Regular.ttf'),
  [fontFamily.monoBold]: require('../../assets/fonts/SpaceMono-Bold.ttf'),
};

/**
 * Loads the app fonts. Returns true once they are ready. If loading fails it also returns true,
 * so the app falls back to system fonts instead of staying on a blank screen.
 */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts(fontAssets);
  return loaded || error != null;
}
