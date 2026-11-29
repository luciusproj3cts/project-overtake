import { Stack } from 'expo-router';

import { useAppFonts } from '../src/theme/fonts';
import { colors } from '../src/theme/tokens';

/**
 * Root navigator. Renders nothing until the fonts are ready so text never flashes in the wrong
 * font. Providers and the sign-in gate are added in Task 5.
 */
export default function RootLayout() {
  const fontsReady = useAppFonts();
  if (!fontsReady) {
    return null;
  }
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}
    />
  );
}
