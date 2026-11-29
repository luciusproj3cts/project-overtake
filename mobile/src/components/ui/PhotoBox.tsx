import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { border, colors, radius, space, type } from '../../theme/tokens';

export type PhotoBoxProps = {
  /** Photo to show; without it a `paperDeep` placeholder with the uppercase label is shown. */
  uri?: string | null;
  /** Placeholder text and the spoken name for screen readers. */
  label: string;
  onPress?: () => void;
  /** Width and height in dp (photos are square). */
  size: number;
};

export function PhotoBox({ uri, label, onPress, size }: PhotoBoxProps) {
  const pressable = onPress != null;
  const sizeStyle = { width: size, height: size };

  // When the box is a button, the button carries the label so screen readers announce it once.
  const content = uri ? (
    <Image
      accessible={!pressable}
      accessibilityRole="image"
      accessibilityLabel={label}
      source={{ uri }}
      resizeMode="cover"
      style={[styles.frame, sizeStyle]}
    />
  ) : (
    <View
      accessible={!pressable}
      accessibilityLabel={label}
      style={[styles.frame, styles.placeholder, sizeStyle]}
    >
      <Text style={styles.label}>{label.toUpperCase()}</Text>
    </View>
  );

  if (!pressable) {
    return content;
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: border.main,
    borderColor: colors.ink,
    borderRadius: radius,
  },
  placeholder: {
    backgroundColor: colors.paperDeep,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.sm,
  },
  label: {
    ...type.label,
    color: colors.ink,
    textAlign: 'center',
  },
});
