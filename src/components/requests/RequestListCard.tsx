import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WashRequestRecord } from '../../types/washRequest';
import { colors, radius, spacing, typography } from '../../theme';

import { RequestStatusBadge } from './RequestStatusBadge';

type Props = {
  request: WashRequestRecord;
  onPress: () => void;
};

export function RequestListCard({ request, onPress }: Props) {
  const when = formatWhen(request);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={styles.title} numberOfLines={1}>
            {request.vehicleLabel}
          </Text>
          <RequestStatusBadge status={request.status} />
        </View>
        <Text style={styles.meta}>{when}</Text>
        {request.extra_service_codes.length > 0 ? (
          <Text style={styles.extras} numberOfLines={1}>
            +{request.extra_service_codes.length} extra
            {request.extra_service_codes.length > 1 ? 's' : ''}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

function formatWhen(r: WashRequestRecord): string {
  if (!r.scheduled_at) return 'Schedule TBD';
  const d = new Date(r.scheduled_at);
  const date = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const slot = r.time_slot_label ?? 'Time TBD';
  return `${date} · ${slot}`;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.92,
  },
  body: {
    flex: 1,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.headerTitle,
    fontSize: 16,
    color: colors.text,
    flex: 1,
  },
  meta: {
    ...typography.cardBody,
    color: colors.textMuted,
  },
  extras: {
    ...typography.cardBody,
    fontSize: 12,
    color: colors.primaryPressed,
    marginTop: spacing.xs,
  },
});
