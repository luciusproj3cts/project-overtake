import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components/ui/Button';
import { colors, space, type } from '../../theme/tokens';

/** Shown while fonts, the saved sign-in and the profile are being read. */
export function LoadingScreen() {
  return (
    <View style={styles.center}>
      <Text style={styles.wordmark}>OVERTAKE</Text>
    </View>
  );
}

/** Signed in, but the profile could not be checked and nothing is saved on the phone yet. */
export function OfflineScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={[styles.center, styles.padded]}>
      <Text style={styles.wordmark}>OVERTAKE</Text>
      <Text style={styles.message}>
        {"Can't reach OVERTAKE. Check your internet connection and try again."}
      </Text>
      <Button label="Try again" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
    gap: space.xl,
  },
  padded: {
    paddingHorizontal: space.lg,
  },
  wordmark: {
    ...type.h1,
    color: colors.ink,
  },
  message: {
    ...type.body,
    color: colors.ink,
    textAlign: 'center',
  },
});
