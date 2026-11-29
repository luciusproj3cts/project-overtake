import { Pressable, StyleSheet, Text, View } from 'react-native';

import { border, colors, fontFamily, space } from '../../theme/tokens';

type TabPressEvent = { type: 'tabPress'; target: string; canPreventDefault: true };

/** The subset of Expo Router's `BottomTabBarProps` the tab bar uses. */
export type TabBarProps = {
  state: { index: number; routes: readonly { key: string; name: string }[] };
  emitter: { emit: (event: TabPressEvent) => { defaultPrevented: boolean } };
  navigateToTab: (routeKey: string) => void;
  insets: { top: number; right: number; bottom: number; left: number };
};

/** The active tab's top border is doubled so state is never shown by colour alone (§7). */
const ACTIVE_TOP_BAR = 6;
const MIN_TAB_HEIGHT = 56;
const LABEL_SIZE = 11;

/**
 * Bottom tab bar (design-system.md §4): equal cells with 2 px ink dividers, a 3 px ink top border,
 * 11 px Space Mono bold uppercase labels, and the active cell filled lime with a thicker top bar.
 * Paper padding below the cells keeps them clear of the Android navigation bar.
 */
export function TabBar({ state, emitter, navigateToTab, insets }: TabBarProps) {
  return (
    <View
      testID="tab-bar"
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: insets.bottom }]}
    >
      {state.routes.map((route, index) => {
        const focused = index === state.index;
        const label = route.name.toUpperCase();

        // Same contract as Expo Router's default tab bar: screens may cancel the press.
        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: focused }}
            onPress={onPress}
            style={[styles.tab, index > 0 && styles.divider, focused ? styles.active : styles.idle]}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.label}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
  },
  tab: {
    flex: 1,
    minHeight: MIN_TAB_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xs,
    borderColor: colors.ink,
    borderTopWidth: border.main,
  },
  divider: {
    borderLeftWidth: border.divider,
  },
  active: {
    backgroundColor: colors.accent,
    borderTopWidth: ACTIVE_TOP_BAR,
  },
  idle: {
    backgroundColor: colors.paper,
  },
  label: {
    fontFamily: fontFamily.monoBold,
    fontSize: LABEL_SIZE,
    lineHeight: 16,
    color: colors.ink,
  },
});
