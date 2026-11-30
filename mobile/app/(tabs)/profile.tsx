import { StyleSheet, Text } from 'react-native';

import { Screen } from '../../src/components/ui/Screen';
import { SignOutButton } from '../../src/features/auth/SignOutButton';
import { colors, space, type } from '../../src/theme/tokens';

/** Placeholder: profile and cars are built later in Part 1 (Tasks 9 and 10). */
export default function ProfileScreen() {
  return (
    <Screen title="Profile">
      <Text style={styles.note}>Your profile and cars are coming later in Part 1.</Text>
      <SignOutButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { ...type.body, color: colors.muted, marginBottom: space.xl },
});
