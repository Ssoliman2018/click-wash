import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabListEmptyCard } from '../../../src/components/layout';
import { VehicleListRow } from '../../../src/components/vehicles';
import { useGarageVehicles } from '../../../src/hooks/useGarageVehicles';
import type { Vehicle } from '../../../src/types';
import { colors, radius, shadows, spacing, typography } from '../../../src/theme';

function matchesSearch(vehicle: Vehicle, q: string): boolean {
  if (!q.trim()) return true;
  const needle = q.trim().toLowerCase();
  const hay = [
    vehicle.label,
    vehicle.make,
    vehicle.model,
    vehicle.plate_number,
    vehicle.color,
    vehicle.year != null ? String(vehicle.year) : '',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return hay.includes(needle);
}

export default function VehiclesScreen() {
  const insets = useSafeAreaInsets();
  const { vehicles, isEmpty, isLoading } = useGarageVehicles();
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => vehicles.filter((v) => matchesSearch(v, query)),
    [vehicles, query],
  );

  const goAdd = () => {
    router.push('/vehicles/add');
  };

  const listEmpty = isLoading ? (
    <ActivityIndicator style={styles.loader} color={colors.primary} />
  ) : isEmpty ? (
    <TabListEmptyCard
      icon="car-outline"
      title="No vehicles yet"
      body="Add your first car, plate, and color so booking a wash takes seconds."
      ctaLabel="Add vehicle"
      onCtaPress={goAdd}
    />
  ) : (
    <View style={styles.noMatches}>
      <Text style={styles.noMatchesTitle}>No matches</Text>
      <Text style={styles.noMatchesBody}>Try a different search term.</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <View style={styles.headerBlock}>
        <Text style={styles.screenTitle}>My Vehicles</Text>
        <View style={styles.searchShell}>
          <Ionicons name="search-outline" size={20} color={colors.textPlaceholder} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search your vehicles..."
            placeholderTextColor={colors.textPlaceholder}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
            accessibilityLabel="Search vehicles"
          />
        </View>
      </View>

      <FlatList<Vehicle>
        data={isEmpty ? [] : filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <VehicleListRow vehicle={item} />}
        contentContainerStyle={[
          styles.listContent,
          (isEmpty || filtered.length === 0) && styles.listContentEmpty,
        ]}
        ListEmptyComponent={
          isLoading || isEmpty || filtered.length === 0 ? listEmpty : null
        }
        keyboardShouldPersistTaps="handled"
      />

      <Pressable
        style={({ pressed }) => [
          styles.fab,
          shadows.card,
          { bottom: Math.max(insets.bottom, spacing.md) + spacing.lg },
          pressed && styles.fabPressed,
        ]}
        onPress={goAdd}
        accessibilityRole="button"
        accessibilityLabel="Add vehicle"
      >
        <Ionicons name="add" size={28} color={colors.textOnPrimary} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  headerBlock: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  screenTitle: {
    ...typography.screenTitle,
    fontSize: 26,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  searchShell: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.authInput,
    fontSize: 16,
    color: colors.textPrimary,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: 120,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  noMatches: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  noMatchesTitle: {
    ...typography.headerTitle,
    color: colors.textPrimary,
  },
  noMatchesBody: {
    ...typography.cardBody,
    color: colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabPressed: {
    opacity: 0.92,
  },
  loader: {
    marginTop: spacing.xl,
  },
});
