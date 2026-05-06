import { Stack } from 'expo-router';
import { StyleSheet, type ViewStyle } from 'react-native';

import { colors, typography } from '../../src/theme';

const authHeaderStyle: ViewStyle = {
  backgroundColor: colors.surface,
  borderBottomWidth: StyleSheet.hairlineWidth,
  borderBottomColor: colors.borderOnSurface,
};

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: 'Back',
        headerShown: true,
        headerShadowVisible: false,
        headerStyle: authHeaderStyle as unknown as { backgroundColor?: string },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          ...typography.headerTitle,
          color: colors.textPrimary,
        },
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="login" options={{ title: 'Sign in' }} />
      <Stack.Screen name="login-email" options={{ title: 'Sign in' }} />
      <Stack.Screen name="create-account" options={{ title: 'Create Account' }} />
      <Stack.Screen name="otp" options={{ title: 'Verification' }} />
    </Stack>
  );
}
