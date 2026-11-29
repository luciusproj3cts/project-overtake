import { Stack } from 'expo-router';

/** Root navigator. Fonts, providers and the sign-in gate are added in Tasks 2 and 5. */
export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
