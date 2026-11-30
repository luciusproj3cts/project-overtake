import { useState } from 'react';
import { StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';

import { border, colors, radius, space, type } from '../../theme/tokens';

export type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  /** Shown under the field in `danger` colour; also turns the border red. */
  error?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  keyboardType?: TextInputProps['keyboardType'];
  /** Autofill hint for the phone and password managers (e.g. 'email', 'current-password'). */
  autoComplete?: TextInputProps['autoComplete'];
};

const FOCUSED_BORDER = 4;

/**
 * Text input: paper background, 3 px ink border, Space Mono. Focus thickens the border to 4 px
 * and gives the label a lime background; an error uses a danger border and message.
 */
export function TextField({
  label,
  value,
  onChangeText,
  error,
  secureTextEntry,
  autoCapitalize,
  keyboardType,
  autoComplete,
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const borderWidth = focused ? FOCUSED_BORDER : border.main;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, focused && styles.labelFocused]}>{label.toUpperCase()}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        autoComplete={autoComplete}
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          {
            borderWidth,
            // Keep the text still when the border thickens.
            paddingHorizontal: space.md - (borderWidth - border.main),
            borderColor: error ? colors.danger : colors.ink,
          },
        ]}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: space.xs,
  },
  label: {
    ...type.label,
    color: colors.ink,
    alignSelf: 'flex-start',
    paddingHorizontal: space.xs,
  },
  labelFocused: {
    backgroundColor: colors.accent,
  },
  input: {
    ...type.body,
    minHeight: 48,
    color: colors.ink,
    backgroundColor: colors.paper,
    borderRadius: radius,
  },
  error: {
    ...type.body,
    color: colors.danger,
  },
});
