import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { Screen } from '../../components/ui/Screen';
import { colors, space, type } from '../../theme/tokens';

/** Shared frame for the sign-in screens: title, scrollable form, keyboard-friendly taps. */
export function AuthForm({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Screen title={title}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
        {children}
      </ScrollView>
    </Screen>
  );
}

/** A form-level message (server error or confirmation note). */
export function FormMessage({ children, tone }: { children: ReactNode; tone: 'error' | 'info' }) {
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[styles.message, tone === 'error' ? styles.error : styles.info]}
    >
      {children}
    </Text>
  );
}

/** "OR" between email sign-in and the Google button. */
export function FormDivider() {
  return <Text style={styles.divider}>OR</Text>;
}

/** Underlined text link to another sign-in screen. */
export function FormLink({ href, children }: { href: Href; children: string }) {
  return (
    <Link href={href} style={styles.link}>
      {children}
    </Link>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg, paddingBottom: space.xxl },
  message: { ...type.body },
  error: { color: colors.danger },
  info: { color: colors.ink },
  divider: { ...type.label, color: colors.muted, textAlign: 'center' },
  link: {
    ...type.body,
    color: colors.ink,
    textDecorationLine: 'underline',
    paddingVertical: space.sm,
  },
});
