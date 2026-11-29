import { Redirect } from 'expo-router';

/** Opens the app on the DRIVE tab. Task 5 replaces this with the sign-in / onboarding gate. */
export default function Index() {
  return <Redirect href="/drive" />;
}
