import { Stack } from 'expo-router';
import { StyleSheet, type ViewStyle } from 'react-native';

import { colors, typography } from '../../src/theme';

const stackHeaderStyle: ViewStyle = {
  backgroundColor: colors.surface,
  borderBottomWidth: StyleSheet.hairlineWidth,
  borderBottomColor: colors.borderOnSurface,
};

export default function VehicleLayout() {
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
      <Stack.Screen name="add" options={{ headerShown: false }} />
      <Stack.Screen name="edit" options={{ title: 'Edit Vehicle' }} />
      <Stack.Screen name="details" options={{ title: 'Details' }} />
    </Stack>
  );
}
