import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme';

import { AppButton } from './AppButton';
import { AppCard } from './AppCard';

type Props = {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionTitle?: string;
  onActionPress?: () => void;
  children?: ReactNode;
};

export function EmptyState({
  icon = 'folder-open-outline',
  title,
  description,
  actionTitle,
  onActionPress,
  children,
}: Props) {
  return (
    <View style={styles.wrap}>
      <AppCard style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name={icon} size={36} color={colors.primary} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{description}</Text>
        {actionTitle && onActionPress ? (
          <AppButton title={actionTitle} onPress={onActionPress} style={styles.btn} />
        ) : null}
        {children}
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
  },
  card: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.canvasElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.headerTitle,
    fontSize: 20,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  body: {
    ...typography.cardBody,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  btn: {
    marginTop: spacing.md,
    minWidth: 200,
  },
});
