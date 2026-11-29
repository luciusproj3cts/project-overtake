import { StyleSheet, Text } from 'react-native';

import { Screen } from '../../src/components/ui/Screen';
import { colors, type } from '../../src/theme/tokens';

/** Placeholder: leaderboards (distance and trips, this week and all-time) arrive in Part 4. */
export default function RanksScreen() {
  return (
    <Screen title="Ranks">
      <Text style={styles.note}>Leaderboards are coming in Part 4.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { ...type.body, color: colors.muted },
});
