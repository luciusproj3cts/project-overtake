import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { colors, space, type } from '../../src/theme/tokens';

/** Placeholder: trip recording (START) and the trip list under it arrive in Part 2. */
export default function DriveScreen() {
  return (
    <Screen title="Drive">
      <View style={styles.section}>
        <Button label="Start" disabled onPress={() => {}} />
        <Text style={styles.note}>Trip recording is coming in Part 2.</Text>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          TRIPS
        </Text>
        <Text style={styles.note}>Your trips will be listed here. Coming in Part 2.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.md, marginBottom: space.xl },
  heading: { ...type.h2, color: colors.ink },
  note: { ...type.body, color: colors.muted },
});
