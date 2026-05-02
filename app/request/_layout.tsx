import { Stack } from 'expo-router';
import { StyleSheet, type ViewStyle } from 'react-native';

import { colors, typography } from '../../src/theme';

const stackHeaderStyle: ViewStyle = {
  backgroundColor: colors.surface,
  borderBottomWidth: StyleSheet.hairlineWidth,
  borderBottomColor: colors.borderOnSurface,
};

export default function RequestLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'Back',
        headerShadowVisible: false,
        headerStyle: stackHeaderStyle as unknown as { backgroundColor?: string },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          ...typography.headerTitle,
          color: colors.textPrimary,
        },
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="create" options={{ title: 'New request' }} />
      <Stack.Screen name="extra-services" options={{ title: 'Extra services' }} />
      <Stack.Screen name="details" options={{ title: 'Request' }} />
    </Stack>
  );
}
