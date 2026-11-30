import { StyleSheet, Text } from 'react-native';

import { Screen } from '../../src/components/ui/Screen';
import { colors, type } from '../../src/theme/tokens';

/** Placeholder: email sign-in arrives in Task 6, Google sign-in in Task 7. */
export default function SignInScreen() {
  return (
    <Screen title="Sign in">
      <Text style={styles.note}>Email sign-in arrives in Task 6 and Google sign-in in Task 7.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { ...type.body, color: colors.muted },
});
