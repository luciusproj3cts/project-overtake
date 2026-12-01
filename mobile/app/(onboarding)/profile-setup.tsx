import { StyleSheet, Text } from 'react-native';

import { Screen } from '../../src/components/ui/Screen';
import { SignOutButton } from '../../src/features/auth/SignOutButton';
import { DevPhotoTest } from '../../src/features/photos/DevPhotoTest';
import { colors, space, type } from '../../src/theme/tokens';

/** Placeholder: choosing a username and display name arrives in Task 9. */
export default function ProfileSetupScreen() {
  return (
    <Screen title="Profile setup">
      <Text style={styles.note}>Choosing your username and display name arrives in Task 9.</Text>
      <SignOutButton />
      {/* Task 8 phone check only; never in release builds. */}
      {__DEV__ ? <DevPhotoTest /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { ...type.body, color: colors.muted, marginBottom: space.xl },
});
