import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, space, type } from '../../theme/tokens';

export type ScreenProps = {
  /** Shown as an uppercase h1 header at the top. */
  title?: string;
  children?: ReactNode;
};

/** Page container: paper background, 16 px side margins, kept clear of notches and system bars. */
export function Screen({ title, children }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        {title ? (
          <Text accessibilityRole="header" style={styles.title}>
            {title.toUpperCase()}
          </Text>
        ) : null}
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    flex: 1,
    paddingHorizontal: space.lg,
  },
  title: {
    ...type.h1,
    color: colors.ink,
    marginTop: space.lg,
    marginBottom: space.lg,
  },
});
