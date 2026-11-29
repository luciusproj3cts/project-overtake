import { Tabs } from 'expo-router';

import { TabBar } from '../../src/components/ui/TabBar';

/**
 * Four bottom tabs in this order: DRIVE · RANKS · SOCIAL · PROFILE (design-system.md §4).
 * DRIVE is the first route, so it is the initial tab and the back target without extra settings.
 */
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="drive" />
      <Tabs.Screen name="ranks" />
      <Tabs.Screen name="social" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
