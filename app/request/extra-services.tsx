import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeSurfaceCard } from '../../src/components/home';
import { EXTRA_SERVICE_OPTIONS } from '../../src/data/extraServices.catalog';
import { useWashRequests } from '../../src/hooks/useWashRequests';
import { useRequestsStore } from '../../src/store/requests.store';
import { colors, radius, spacing, typography } from '../../src/theme';

export default function RequestExtraServicesScreen() {
  const draft = useRequestsStore((s) => s.draft);
  const { submitBooking } = useWashRequests();
  const [selected, setSelected] = useState<string[]>(() => [...draft.extraCodes]);

  const toggle = (code: string) => {
    setSelected((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  const totalEgp = useMemo(
    () =>
      EXTRA_SERVICE_OPTIONS.filter((o) => selected.includes(o.code)).reduce(
        (sum, o) => sum + o.priceEgp,
        0,
      ),
    [selected],
  );

  const onConfirm = () => {
    void (async () => {
      useRequestsStore.getState().setDraftExtras(selected);
      const result = await submitBooking(selected);
      if (!result.ok) {
        Alert.alert('Could not create', result.error.message);
        return;
      }
      router.replace({ pathname: '/request/details', params: { id: result.id } });
    })();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.lead}>Add detailing or protection add-ons for this visit.</Text>

        <HomeSurfaceCard>
          {EXTRA_SERVICE_OPTIONS.map((opt, i) => {
            const on = selected.includes(opt.code);
            return (
              <Pressable
                key={opt.code}
                style={({ pressed }) => [
                  styles.option,
                  i > 0 && styles.optionBorder,
                  on && styles.optionOn,
                  pressed && styles.pressed,
                ]}
                onPress={() => toggle(opt.code)}
              >
                <View style={styles.optionLeft}>
                  <Text style={styles.optionTitle}>{opt.name}</Text>
                  <Text style={styles.optionDesc}>{opt.description}</Text>
                  <Text style={styles.optionPrice}>{opt.priceEgp} EGP</Text>
                </View>
                <View style={[styles.check, on && styles.checkOn]}>
                  {on ? <Ionicons name="checkmark" size={18} color={colors.textOnPrimary} /> : null}
                </View>
              </Pressable>
            );
          })}
        </HomeSurfaceCard>

        <View style={styles.summary}>
          <Text style={styles.summaryLabel}>Extras subtotal</Text>
          <Text style={styles.summaryValue}>{totalEgp} EGP</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          onPress={onConfirm}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>Confirm booking</Text>
          <Ionicons name="checkmark-done" size={18} color={colors.textOnPrimary} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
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
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  optionBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderOnSurface,
  },
  optionOn: {
    backgroundColor: colors.primaryMuted06,
  },
  optionLeft: {
    flex: 1,
    gap: spacing.xxs,
  },
  optionTitle: {
    ...typography.headerTitle,
    fontSize: 16,
    color: colors.text,
  },
  optionDesc: {
    ...typography.cardBody,
    color: colors.textMuted,
  },
  optionPrice: {
    ...typography.cardBody,
    fontWeight: '700',
    color: colors.primaryPressed,
    marginTop: spacing.xs,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryPressed,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
  },
  summaryLabel: {
    ...typography.cardBody,
    color: colors.textSecondary,
  },
  summaryValue: {
    ...typography.headerTitle,
    color: colors.textPrimary,
  },
  primary: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 14,
    minHeight: 52,
  },
  primaryText: {
    ...typography.authButton,
    color: colors.textOnPrimary,
  },
  pressed: {
    opacity: 0.9,
  },
});
