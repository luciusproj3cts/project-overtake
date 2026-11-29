import { StyleSheet, Text, View } from 'react-native';

import { colors, type } from '../src/theme/tokens';

/** Placeholder home screen. Replaced by the tab shell and sign-in gate in Tasks 3 and 5. */
export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.wordmark}>OVERTAKE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
  },
  wordmark: {
    ...type.h1,
    color: colors.ink,
  },
});
