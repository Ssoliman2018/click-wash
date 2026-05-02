import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { HomeQuickAction } from '../../types/homeScreen';
import { colors, radius, spacing, typography } from '../../theme';

type Props = {
  actions: HomeQuickAction[];
  onPress?: (id: string) => void;
};

export function HomeQuickActions({ actions, onPress }: Props) {
  return (
    <View style={styles.grid}>
      {actions.map((action) => (
        <Pressable
          key={action.id}
          style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]}
          onPress={() => onPress?.(action.id)}
          accessibilityRole="button"
          accessibilityLabel={action.title}
        >
          <View style={styles.iconWrap}>
            <Ionicons
              name={action.icon as keyof typeof Ionicons.glyphMap}
              size={22}
              color={colors.primary}
            />
          </View>
          <Text style={styles.title}>{action.title}</Text>
          {action.subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {action.subtitle}
            </Text>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
    minHeight: 96,
  },
  tilePressed: {
    opacity: 0.9,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.canvasElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.text,
  },
  subtitle: {
    ...typography.cardBody,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
});
