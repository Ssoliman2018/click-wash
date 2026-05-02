import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeSurfaceCard } from '../../src/components/home';
import { useRequestCreateScreen } from '../../src/hooks/useRequestCreateScreen';
import type { Vehicle } from '../../src/types';
import { colors, radius, spacing, typography } from '../../src/theme';

export default function RequestCreateScreen() {
  const {
    vehicles,
    isEmpty,
    draft,
    setDraftVehicle,
    setDraftSchedule,
    days,
    timeSlotLabels,
    canContinue,
    onContinue,
  } = useRequestCreateScreen();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lead}>Book a wash in two quick steps.</Text>

        <Text style={styles.sectionLabel}>Vehicle</Text>
        {isEmpty ? (
          <HomeSurfaceCard>
            <Text style={styles.muted}>Add a vehicle to your garage first.</Text>
            <Pressable
              style={styles.linkBtn}
              onPress={() => router.push('/vehicles/add')}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>Go to garage</Text>
            </Pressable>
          </HomeSurfaceCard>
        ) : (
          <View style={styles.vehicleList}>
            {vehicles.map((v) => (
              <VehiclePickCard
                key={v.id}
                vehicle={v}
                selected={draft.vehicleId === v.id}
                onSelect={() => setDraftVehicle(v.id)}
              />
            ))}
          </View>
        )}

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Date</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow}>
          {days.map((d) => (
            <Pressable
              key={d.value}
              style={({ pressed }) => [
                styles.dayChip,
                draft.scheduledDate === d.value && styles.dayChipOn,
                pressed && styles.pressed,
              ]}
              onPress={() =>
                setDraftSchedule(d.value, draft.timeSlotLabel ?? timeSlotLabels[0])
              }
            >
              <Text
                style={[
                  styles.dayChipTitle,
                  draft.scheduledDate === d.value && styles.dayChipTitleOn,
                ]}
              >
                {d.label}
              </Text>
              <Text
                style={[
                  styles.dayChipSub,
                  draft.scheduledDate === d.value && styles.dayChipSubOn,
                ]}
              >
                {d.sublabel}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Time slot</Text>
        <Text style={styles.hint}>Placeholder slots — hook to availability later.</Text>
        <View style={styles.slotRow}>
          {timeSlotLabels.map((slot) => (
            <Pressable
              key={slot}
              style={({ pressed }) => [
                styles.slotChip,
                draft.timeSlotLabel === slot && styles.slotChipOn,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                if (draft.scheduledDate) {
                  setDraftSchedule(draft.scheduledDate, slot);
                } else {
                  const first = days[0]?.value;
                  if (first) setDraftSchedule(first, slot);
                }
              }}
            >
              <Text
                style={[
                  styles.slotText,
                  draft.timeSlotLabel === slot && styles.slotTextOn,
                ]}
              >
                {slot}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.primary,
            (!canContinue || pressed) && styles.primaryDim,
          ]}
          onPress={onContinue}
          disabled={!canContinue}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>Continue to extras</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.textOnPrimary} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function VehiclePickCard({
  vehicle,
  selected,
  onSelect,
}: {
  vehicle: Vehicle;
  selected: boolean;
  onSelect: () => void;
}) {
  const title = [vehicle.make, vehicle.model].filter(Boolean).join(' ') || 'Vehicle';
  return (
    <Pressable
      style={({ pressed }) => [
        styles.vCard,
        selected && styles.vCardOn,
        pressed && styles.pressed,
      ]}
      onPress={onSelect}
    >
      <View style={styles.vIcon}>
        <Ionicons name="car-sport-outline" size={22} color={colors.primary} />
      </View>
      <View style={styles.vBody}>
        <Text style={styles.vTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.vMeta}>{vehicle.plate_number ?? '—'}</Text>
      </View>
      {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
    </Pressable>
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
  },
  lead: {
    ...typography.screenSubtitle,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.authFieldLabel,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  sectionSpaced: {
    marginTop: spacing.xl,
  },
  vehicleList: {
    gap: spacing.sm,
  },
  vCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
    gap: spacing.md,
  },
  vCardOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted08,
  },
  vIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.canvasElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vBody: {
    flex: 1,
  },
  vTitle: {
    ...typography.headerTitle,
    fontSize: 16,
    color: colors.textPrimary,
  },
  vMeta: {
    ...typography.cardBody,
    color: colors.textMuted,
  },
  muted: {
    ...typography.cardBody,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  linkBtn: {
    alignSelf: 'flex-start',
  },
  linkText: {
    ...typography.cardBody,
    fontWeight: '700',
    color: colors.primary,
  },
  hRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  dayChip: {
    minWidth: 88,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
  },
  dayChipOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted12,
  },
  dayChipTitle: {
    ...typography.cardBody,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  dayChipTitleOn: {
    color: colors.textPrimary,
  },
  dayChipSub: {
    ...typography.cardBody,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
  dayChipSubOn: {
    color: colors.textMuted,
  },
  hint: {
    ...typography.cardBody,
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  slotRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  slotChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
  },
  slotChipOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted12,
  },
  slotText: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  slotTextOn: {
    color: colors.textPrimary,
  },
  primary: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 14,
    minHeight: 52,
  },
  primaryDim: {
    opacity: 0.45,
  },
  primaryText: {
    ...typography.authButton,
    color: colors.textOnPrimary,
  },
  pressed: {
    opacity: 0.88,
  },
});
