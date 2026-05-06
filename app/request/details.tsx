import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeSurfaceCard } from '../../src/components/home';
import { RequestStatusBadge, RequestStatusTimeline } from '../../src/components/requests';
import { EXTRA_SERVICE_OPTIONS } from '../../src/data/extraServices.catalog';
import { useRequest, useRequests } from '../../src/hooks/useRequests';
import { useVehicles } from '../../src/hooks/useVehicles';
import { useAuthStore } from '../../src/store/auth.store';
import type { WashRequestRecord } from '../../src/types/washRequest';
import { serviceRequestToWashRecord } from '../../src/utils/washRequestMap';
import { colors, radius, spacing, typography } from '../../src/theme';

function useRequestId(): string | undefined {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  if (typeof id === 'string') return id;
  if (Array.isArray(id)) return id[0];
  return undefined;
}

export default function RequestDetailsScreen() {
  const requestId = useRequestId();
  const userId = useAuthStore((s) => s.user?.id);
  const { data: raw, isLoading: requestLoading } = useRequest(requestId);
  const { vehicles, isLoading: vehiclesLoading } = useVehicles(userId);
  const { updateRequestStatus } = useRequests(userId);

  useEffect(() => {
    if (!requestId) {
      router.replace('/(tabs)/requests');
    }
  }, [requestId]);

  const vehiclesById = useMemo(
    () => new Map(vehicles.map((v) => [v.id, v] as const)),
    [vehicles],
  );

  const request = useMemo(
    () => (raw ? serviceRequestToWashRecord(raw, vehiclesById) : undefined),
    [raw, vehiclesById],
  );

  const loading = (requestLoading || vehiclesLoading) && !request;

  if (!requestId) {
    return null;
  }

  if (loading) {
    return null;
  }

  if (!request) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Request not found</Text>
          <Pressable onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.link}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const extrasLines = resolveExtras(request);
  const canCancel =
    request.status !== 'cancelled' &&
    request.status !== 'completed';

  const onCancel = () => {
    Alert.alert('Cancel request', 'Stop this wash request?', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Cancel request',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await updateRequestStatus.mutateAsync({
                id: request.id,
                status: 'cancelled',
              });
            } catch (e) {
              const msg = e instanceof Error ? e.message : 'Something went wrong.';
              Alert.alert('Error', msg);
            }
          })();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>{request.vehicleLabel}</Text>
          <RequestStatusBadge status={request.status} />
          <Text style={styles.heroMeta}>{formatSchedule(request)}</Text>
        </View>

        <Text style={styles.section}>Status</Text>
        <HomeSurfaceCard>
          <RequestStatusTimeline status={request.status} />
        </HomeSurfaceCard>

        <Text style={[styles.section, styles.sectionSpaced]}>Summary</Text>
        <HomeSurfaceCard>
          <DetailLine label="Vehicle" value={request.vehicleLabel} />
          <DetailLine label="When" value={formatSchedule(request)} />
          <DetailLine label="Reference" value={request.id} last />
        </HomeSurfaceCard>

        {extrasLines.length > 0 ? (
          <>
            <Text style={[styles.section, styles.sectionSpaced]}>Extra services</Text>
            <HomeSurfaceCard>
              {extrasLines.map((line, i) => (
                <Text
                  key={line}
                  style={[styles.extraLine, i > 0 && styles.extraLineBorder]}
                >
                  {line}
                </Text>
              ))}
            </HomeSurfaceCard>
          </>
        ) : null}

        {canCancel ? (
          <Pressable
            style={({ pressed }) => [styles.danger, pressed && styles.pressed]}
            onPress={onCancel}
            accessibilityRole="button"
          >
            <Text style={styles.dangerText}>Cancel request</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailLine({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.line, !last && styles.lineBorder]}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text style={styles.lineValue}>{value}</Text>
    </View>
  );
}

function formatSchedule(r: WashRequestRecord): string {
  if (!r.scheduled_at) return 'Schedule TBD';
  const d = new Date(r.scheduled_at);
  const date = d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const slot = r.time_slot_label ?? 'Time TBD';
  return `${date} · ${slot}`;
}

function resolveExtras(r: WashRequestRecord): string[] {
  return r.extra_service_codes
    .map((code) => {
      const opt = EXTRA_SERVICE_OPTIONS.find((o) => o.code === code);
      return opt ? `${opt.name} · ${opt.priceEgp} EGP` : code;
    })
    .filter(Boolean);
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
  hero: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  heroTitle: {
    ...typography.screenTitle,
    fontSize: 24,
    color: colors.textPrimary,
  },
  heroMeta: {
    ...typography.cardBody,
    color: colors.textSecondary,
  },
  section: {
    ...typography.authFieldLabel,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  sectionSpaced: {
    marginTop: spacing.xl,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  lineBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderOnSurface,
  },
  lineLabel: {
    ...typography.cardBody,
    color: colors.textMuted,
  },
  lineValue: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.text,
    flexShrink: 1,
    textAlign: 'right',
  },
  extraLine: {
    ...typography.cardBody,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  extraLineBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderOnSurface,
  },
  danger: {
    marginTop: spacing.xl,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  dangerText: {
    ...typography.authButton,
    color: colors.danger,
  },
  pressed: {
    opacity: 0.88,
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
