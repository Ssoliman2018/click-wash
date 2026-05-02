import { StyleSheet, Text, View } from 'react-native';

import type { WashRequestStatus } from '../../types/washRequest';
import { colors, radius, spacing, typography } from '../../theme';

const FLOW: Exclude<WashRequestStatus, 'cancelled'>[] = [
  'pending',
  'confirmed',
  'in_progress',
  'completed',
];

const LABELS: Record<Exclude<WashRequestStatus, 'cancelled'>, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  in_progress: 'In progress',
  completed: 'Completed',
};

type Props = {
  status: WashRequestStatus;
};

export function RequestStatusTimeline({ status }: Props) {
  if (status === 'cancelled') {
    return (
      <View style={styles.cancelBanner}>
        <Text style={styles.cancelTitle}>Cancelled</Text>
        <Text style={styles.cancelBody}>This wash request will not proceed.</Text>
      </View>
    );
  }

  const activeIndex = FLOW.indexOf(status);

  return (
    <View style={styles.wrap}>
      {FLOW.map((step, index) => {
        const done = index < activeIndex;
        const current = index === activeIndex;
        const lineDone = activeIndex > index;
        return (
          <View key={step} style={styles.row}>
            <View style={styles.track}>
              <View
                style={[
                  styles.dot,
                  done && styles.dotDone,
                  current && styles.dotCurrent,
                ]}
              />
              {index < FLOW.length - 1 ? (
                <View style={[styles.line, lineDone && styles.lineDone]} />
              ) : null}
            </View>
            <View style={styles.labelCol}>
              <Text
                style={[
                  styles.stepTitle,
                  (done || current) && styles.stepTitleActive,
                ]}
              >
                {LABELS[step]}
              </Text>
              {current ? (
                <Text style={styles.stepHint}>Current stage</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 0,
  },
  row: {
    flexDirection: 'row',
    minHeight: 56,
  },
  track: {
    width: 20,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    backgroundColor: colors.surface,
  },
  dotDone: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryPressed,
  },
  dotCurrent: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted12,
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 20,
    backgroundColor: colors.borderOnSurface,
    marginVertical: 2,
  },
  lineDone: {
    backgroundColor: colors.primary,
  },
  labelCol: {
    flex: 1,
    paddingLeft: spacing.md,
    paddingBottom: spacing.md,
  },
  stepTitle: {
    ...typography.cardBody,
    color: colors.textMuted,
    fontWeight: '600',
  },
  stepTitleActive: {
    color: colors.text,
  },
  stepHint: {
    ...typography.cardBody,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
  cancelBanner: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    backgroundColor: colors.dangerMuted10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.danger,
    gap: spacing.xs,
  },
  cancelTitle: {
    ...typography.headerTitle,
    color: colors.danger,
  },
  cancelBody: {
    ...typography.cardBody,
    color: colors.textMuted,
  },
});
