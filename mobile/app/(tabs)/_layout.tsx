import { Tabs } from 'expo-router';

import { TabBar } from '../../src/components/ui/TabBar';

export const unstable_settings = { initialRouteName: 'drive' };

/** Four bottom tabs in this order: DRIVE · RANKS · SOCIAL · PROFILE (design-system.md §4). */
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
