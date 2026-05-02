import 'react-native-gesture-handler';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import { AuthGate } from '../src/components/auth/AuthGate';
import { useAuthSession } from '../src/hooks/useAuthSession';
import { queryClient } from '../src/lib/queryClient';
import { useAuthStore } from '../src/store/auth.store';
import { colors } from '../src/theme';

function AuthSessionRoot() {
  useAuthSession();
  return null;
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const showNavigator = ready && !isAuthLoading;

  useEffect(() => {
    let cancelled = false;

    async function prepare() {
      // Hook for future: fonts, feature flags, etc.
      await Promise.resolve();
      if (!cancelled) setReady(true);
    }

    void prepare();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <GestureHandlerRootView style={styles.gestureRoot}>
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <AuthSessionRoot />
        <StatusBar style="dark" />
        {!showNavigator ? (
          <SafeAreaView style={styles.shell} edges={['top', 'right', 'bottom', 'left']}>
            <ActivityIndicator
              size="large"
              color={colors.primary}
              accessibilityLabel="Loading"
            />
          </SafeAreaView>
        ) : (
          <>
            <AuthGate />
            <Stack
              screenOptions={{
                animation: 'default',
                headerShown: true,
              }}
            >
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="vehicle" options={{ headerShown: false }} />
              <Stack.Screen name="request" options={{ headerShown: false }} />
            </Stack>
          </>
        )}
      </SafeAreaProvider>
    </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  shell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.canvas,
  },
});
