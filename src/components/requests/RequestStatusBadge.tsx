import { StyleSheet, Text, View } from 'react-native';

import type { WashRequestStatus } from '../../types/washRequest';
import { colors, radius, spacing, typography } from '../../theme';

const TONE: Record<
  WashRequestStatus,
  { label: string; fg: string; bg: string }
> = {
  pending: { label: 'Pending', fg: colors.textPrimary, bg: colors.surfaceMuted },
  confirmed: { label: 'Confirmed', fg: colors.successOnMuted, bg: colors.successMuted },
  in_progress: { label: 'In progress', fg: colors.primaryPressed, bg: colors.primaryMuted12 },
  completed: { label: 'Completed', fg: colors.textMuted, bg: colors.surfaceMuted },
  cancelled: { label: 'Cancelled', fg: colors.danger, bg: colors.dangerMuted12 },
};

type Props = {
  status: WashRequestStatus;
};

export function RequestStatusBadge({ status }: Props) {
  const tone = TONE[status];
  return (
    <View style={[styles.wrap, { backgroundColor: tone.bg }]}>
      <Text style={[styles.text, { color: tone.fg }]}>{tone.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  text: {
    ...typography.tabLabel,
    fontSize: 11,
    textTransform: 'uppercase',
  },
});
