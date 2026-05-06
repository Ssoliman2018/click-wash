import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeSurfaceCard } from '../../src/components/home';
import { useGarageVehicles } from '../../src/hooks/useGarageVehicles';
import { colors, radius, spacing, typography } from '../../src/theme';

function useVehicleId(): string | undefined {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  if (typeof id === 'string') return id;
  if (Array.isArray(id)) return id[0];
  return undefined;
}

export default function VehicleDetailsScreen() {
  const vehicleId = useVehicleId();
  const { vehicles, deleteVehicle, setDefaultVehicle, isLoading } = useGarageVehicles();

  useEffect(() => {
    if (!vehicleId) {
      router.replace('/(tabs)/vehicles');
    }
  }, [vehicleId]);

  const vehicle = useMemo(
    () => (vehicleId ? vehicles.find((v) => v.id === vehicleId) : undefined),
    [vehicles, vehicleId],
  );

  if (!vehicleId) {
    return null;
  }

  if (isLoading && !vehicle) {
    return null;
  }

  if (!vehicle) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Vehicle not found</Text>
          <Pressable onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.link}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const onDelete = () => {
    Alert.alert(
      'Remove vehicle',
      'This will delete the vehicle from your garage.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              const result = await deleteVehicle(vehicle.id);
              if (result.ok) {
                router.replace('/(tabs)/vehicles');
              }
            })();
          },
        },
      ],
    );
  };

  const onSetDefault = () => {
    void (async () => {
      const result = await setDefaultVehicle(vehicle.id);
      if (!result.ok) {
        Alert.alert('Could not update', result.error.message);
        return;
      }
      Alert.alert('Default vehicle', 'This vehicle is now your default for new bookings.');
    })();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="car-sport-outline" size={32} color={colors.primary} />
          </View>
          <Text style={styles.heroTitle}>
            {[vehicle.make, vehicle.model].filter(Boolean).join(' ') || 'Vehicle'}
          </Text>
          <Text style={styles.heroPlate}>{vehicle.plate_number ?? '—'}</Text>
          {vehicle.is_default ? (
            <View style={styles.defaultPill}>
              <Text style={styles.defaultPillText}>Default vehicle</Text>
            </View>
          ) : null}
        </View>

        <HomeSurfaceCard>
          <DetailRow label="Brand" value={vehicle.make ?? '—'} />
          <DetailRow label="Model" value={vehicle.model ?? '—'} />
          <DetailRow label="Year" value={vehicle.year != null ? String(vehicle.year) : '—'} />
          <DetailRow label="Color" value={vehicle.color ?? '—'} />
          <DetailRow label="Plate" value={vehicle.plate_number ?? '—'} last />
        </HomeSurfaceCard>

        <Pressable
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          onPress={() =>
            router.push({ pathname: '/vehicle/edit', params: { id: vehicle.id } })
          }
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>Edit vehicle</Text>
        </Pressable>

        {!vehicle.is_default ? (
          <Pressable
            style={({ pressed }) => [styles.ghost, pressed && styles.pressed]}
            onPress={onSetDefault}
            accessibilityRole="button"
          >
            <Text style={styles.ghostText}>Set as default</Text>
          </Pressable>
        ) : null}

        <Pressable
          style={({ pressed }) => [styles.danger, pressed && styles.pressed]}
          onPress={onDelete}
          accessibilityRole="button"
        >
          <Text style={styles.dangerText}>Delete vehicle</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.detailRow, !last && styles.detailBorder]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.canvasElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  heroTitle: {
    ...typography.screenTitle,
    fontSize: 22,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  heroPlate: {
    ...typography.headerTitle,
    color: colors.primary,
  },
  defaultPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryMuted20,
  },
  defaultPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryPressed,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  detailBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderOnSurface,
  },
  detailLabel: {
    ...typography.cardBody,
    color: colors.textMuted,
  },
  detailValue: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.text,
    flexShrink: 1,
    textAlign: 'right',
  },
  secondary: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  ghost: {
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  danger: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
  secondaryText: {
    ...typography.authButton,
    color: colors.primary,
  },
  ghostText: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dangerText: {
    ...typography.authButton,
    color: colors.danger,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  missingTitle: {
    ...typography.headerTitle,
    color: colors.textPrimary,
  },
  link: {
    ...typography.cardBody,
    color: colors.primary,
    fontWeight: '600',
  },
});
