import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';

import { colors, shadows, spacing, tabBar, typography } from '../../src/theme';

type TabName = 'home' | 'subscribe' | 'vehicles' | 'requests' | 'profile';

const tabIcons: Record<TabName, { outline: keyof typeof Ionicons.glyphMap; solid: keyof typeof Ionicons.glyphMap }> = {
  home: { outline: 'home-outline', solid: 'home' },
  subscribe: { outline: 'card-outline', solid: 'card' },
  vehicles: { outline: 'car-outline', solid: 'car' },
  requests: { outline: 'document-text-outline', solid: 'document-text' },
  profile: { outline: 'person-outline', solid: 'person' },
};

const tabTitles: Record<TabName, string> = {
  home: 'Home',
  subscribe: 'Subscribe',
  vehicles: 'Vehicles',
  requests: 'Requests',
  profile: 'Profile',
};

function tabIcon(name: TabName, focused: boolean, color: string) {
  const { outline, solid } = tabIcons[name];
  return (
    <Ionicons
      name={focused ? solid : outline}
      size={tabBar.iconSize}
      color={color}
    />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: tabBar.headerBackground,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.borderOnSurface,
        },
        headerTitleStyle: {
          ...typography.headerTitle,
          color: tabBar.headerTitle,
        },
        tabBarActiveTintColor: tabBar.active,
        tabBarInactiveTintColor: tabBar.inactive,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: tabTitles.home,
          tabBarIcon: ({ color, focused }) => tabIcon('home', focused, color),
        }}
      />
      <Tabs.Screen
        name="subscribe"
        options={{
          title: 'Subscription',
          tabBarLabel: tabTitles.subscribe,
          tabBarIcon: ({ color, focused }) => tabIcon('subscribe', focused, color),
        }}
      />
      <Tabs.Screen
        name="vehicles"
        options={{
          title: 'My Vehicles',
          tabBarLabel: tabTitles.vehicles,
          tabBarIcon: ({ color, focused }) => tabIcon('vehicles', focused, color),
        }}
      />
      <Tabs.Screen
        name="requests"
        options={{
          title: tabTitles.requests,
          tabBarIcon: ({ color, focused }) => tabIcon('requests', focused, color),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: tabTitles.profile,
          tabBarIcon: ({ color, focused }) => tabIcon('profile', focused, color),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: tabBar.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tabBar.border,
    paddingTop: spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? spacing.xs : spacing.sm + spacing.xxs,
    ...shadows.tabBar,
  },
  tabLabel: {
    ...typography.tabLabel,
    marginBottom: Platform.OS === 'ios' ? spacing.xxs : spacing.xs,
  },
});
