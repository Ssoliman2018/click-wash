import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme';

export type StatusBadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

type Props = {
  label: string;
  tone?: StatusBadgeTone;
};

const TONE: Record<
  StatusBadgeTone,
  { fg: string; bg: string }
> = {
  neutral: { fg: colors.textPrimary, bg: colors.surfaceMuted },
  accent: { fg: colors.primaryPressed, bg: colors.primaryMuted12 },
  success: { fg: colors.successOnMuted, bg: colors.successMuted },
  warning: { fg: colors.primaryPressed, bg: colors.primaryMuted12 },
  danger: { fg: colors.danger, bg: colors.dangerMuted12 },
};

export function StatusBadge({ label, tone = 'neutral' }: Props) {
  const t = TONE[tone];
  return (
    <View style={[styles.wrap, { backgroundColor: t.bg }]}>
      <Text style={[styles.text, { color: t.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    maxWidth: '100%',
  },
  text: {
    ...typography.tabLabel,
    fontSize: 11,
    textTransform: 'uppercase',
  },
});
