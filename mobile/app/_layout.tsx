import { Stack } from 'expo-router';

import { resolveRoute } from '../src/features/auth/resolveRoute';
import { LoadingScreen, OfflineScreen } from '../src/features/auth/StartupScreens';
import { useAuthLinkSignIn } from '../src/features/auth/useAuthLinkSignIn';
import { SessionProvider, useSession } from '../src/features/auth/useSession';
import { MyProfileProvider, useMyProfile } from '../src/features/profile/useMyProfile';
import { useAppFonts } from '../src/theme/fonts';
import { colors } from '../src/theme/tokens';

export default function RootLayout() {
  return (
    <SessionProvider>
      <MyProfileProvider>
        <RootNavigator />
      </MyProfileProvider>
    </SessionProvider>
  );
}

/**
 * The startup gate. Exactly one area is unlocked at a time (sign-in, profile setup or the app);
 * Expo Router sends the user to whichever one is unlocked.
 */
function RootNavigator() {
  useAuthLinkSignIn();
  const fontsLoaded = useAppFonts();
  const { session, loading: sessionLoading } = useSession();
  const { profile, loading: profileLoading, error: profileError, refresh } = useMyProfile();
  const route = resolveRoute({
    fontsLoaded,
    sessionLoading,
    session,
    profileLoading,
    profile,
    profileError,
  });

  if (route === 'loading') {
    return <LoadingScreen />;
  }
  if (route === 'offline') {
    return <OfflineScreen onRetry={() => void refresh()} />;
  }
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
      <Stack.Protected guard={route === 'app'}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={route === 'onboarding'}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>
      <Stack.Protected guard={route === 'auth'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
