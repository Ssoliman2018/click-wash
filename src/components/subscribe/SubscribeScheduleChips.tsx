import { StyleSheet, Text, View } from 'react-native';

import { WASH_SCHEDULE_DAYS } from '../../data/subscribe.mock';
import { colors, spacing } from '../../theme';

const WEEKDAY_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const WEEKDAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

const selectedIndexSet = new Set(
  WASH_SCHEDULE_DAYS.map((d) => WEEKDAY_FULL.indexOf(d as (typeof WEEKDAY_FULL)[number])),
);

export function SubscribeScheduleChips() {
  return (
    <View style={styles.row}>
      {WEEKDAY_FULL.map((_, index) => {
        const selected = selectedIndexSet.has(index);
        return (
          <View key={WEEKDAY_FULL[index]} style={styles.dayCol}>
            <View
              style={[
                styles.circle,
                selected ? styles.circleSelected : styles.circleIdle,
              ]}
            >
              <Text style={[styles.circleText, selected && styles.circleTextSelected]}>
                {WEEKDAY_LETTER[index]}
              </Text>
            </View>
            {selected ? <View style={styles.dot} /> : <View style={styles.dotPlaceholder} />}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: spacing.xs,
  },
  dayCol: {
    alignItems: 'center',
    flex: 1,
    maxWidth: 48,
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleSelected: {
    backgroundColor: colors.primary,
    borderWidth: 0,
  },
  circleIdle: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  circleText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  circleTextSelected: {
    color: colors.textOnPrimary,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.primary,
    marginTop: 6,
  },
  dotPlaceholder: {
    height: 11,
    marginTop: 0,
  },
});
