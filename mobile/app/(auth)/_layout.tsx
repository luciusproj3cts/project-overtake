import { Stack } from 'expo-router';

/** Signed-out area (sign in, sign up, forgot password from Task 6). */
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
