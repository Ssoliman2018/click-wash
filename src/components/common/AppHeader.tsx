import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../theme';

type Props = {
  title: string;
  subtitle?: string;
  /** Optional back control (e.g. `router.back`). */
  onBackPress?: () => void;
  right?: ReactNode;
};

export function AppHeader({ title, subtitle, onBackPress, right }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {onBackPress ? (
          <Pressable
            onPress={onBackPress}
            hitSlop={12}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={22} color={colors.primary} />
          </Pressable>
        ) : null}
        <View style={styles.titles}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  back: {
    marginTop: 2,
  },
  pressed: {
    opacity: 0.75,
  },
  titles: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.screenTitle,
    fontSize: 24,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.screenSubtitle,
    color: colors.textSecondary,
  },
  right: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    minHeight: 28,
  },
});
