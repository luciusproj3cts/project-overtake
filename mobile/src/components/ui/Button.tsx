import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  type ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { border, colors, radius, shadow, space, type } from '../../theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** Shows a spinner and ignores presses (e.g. while saving). */
  loading?: boolean;
  /** Small image before the label (e.g. the Google G); replaced by the spinner while loading. */
  icon?: ImageSourcePropType;
};

const looks = {
  primary: { fill: colors.accent, text: colors.ink, raised: true },
  secondary: { fill: 'transparent', text: colors.ink, raised: false },
  danger: { fill: colors.danger, text: colors.paper, raised: true },
} as const;

/** Icon size: fits the 32 dp content height of a 56 dp button (12 dp padding top and bottom). */
const ICON_SIZE = 32;

/** Solid ink block offset right and down, no blur (design-system.md §3). */
const HARD_SHADOW = `${shadow.offset}px ${shadow.offset}px 0px ${colors.ink}`;

/**
 * Brutalist button: square, 3 px ink border, uppercase display label. Raised variants carry a
 * hard shadow; pressing collapses the shadow and shifts the button into its place ("pushed in").
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
}: ButtonProps) {
  const [pressedIn, setPressedIn] = useState(false);
  const look = looks[variant];
  const inactive = disabled || loading;
  const pushed = pressedIn && !inactive;
  const showShadow = look.raised && !pushed && !disabled;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      onPressIn={() => setPressedIn(true)}
      onPressOut={() => setPressedIn(false)}
      style={[
        styles.base,
        { backgroundColor: disabled ? colors.paperDeep : look.fill },
        showShadow && styles.shadow,
        pushed && styles.pushed,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator accessibilityLabel="Loading" color={look.text} />
        ) : icon ? (
          <Image testID="button-icon" source={icon} style={styles.icon} />
        ) : null}
        <Text style={[styles.label, { color: disabled ? colors.muted : look.text }]}>
          {label.toUpperCase()}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: border.main,
    borderColor: colors.ink,
    borderRadius: radius,
  },
  shadow: {
    boxShadow: HARD_SHADOW,
  },
  pushed: {
    transform: [{ translateX: shadow.offset }, { translateY: shadow.offset }],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
  label: {
    ...type.h2,
    textAlign: 'center',
  },
});
