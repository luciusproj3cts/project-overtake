import { StyleSheet, Text } from 'react-native';

import { Screen } from '../../src/components/ui/Screen';
import { colors, type } from '../../src/theme/tokens';

/** Placeholder: the community feed (posts, comments, likes) arrives in Part 5. */
export default function SocialScreen() {
  return (
    <Screen title="Social">
      <Text style={styles.note}>Posts and comments from other drivers are coming in Part 5.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { ...type.body, color: colors.muted },
});
