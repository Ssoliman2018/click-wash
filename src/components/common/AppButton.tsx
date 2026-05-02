import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

type Props = {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  style?: ViewStyle;
};

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  leftIcon,
  style,
}: Props) {
  const busy = loading || disabled;
  const v = variantStyles[variant];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor:
            variant === 'primary' && pressed && !busy
              ? colors.primaryPressed
              : v.bg,
          borderColor:
            variant === 'primary' && pressed && !busy
              ? colors.primaryPressed
              : v.border,
        },
        busy && styles.dim,
        pressed && !busy && variant !== 'primary' && styles.pressed,
        style,
      ]}
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityState={{ disabled: busy }}
    >
      {loading ? (
        <ActivityIndicator color={v.spinner} />
      ) : (
        <>
          {leftIcon}
          <Text style={[styles.label, { color: v.text }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  label: {
    ...typography.authButton,
  },
  dim: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.92,
  },
});

const variantStyles: Record<
  AppButtonVariant,
  { bg: string; border: string; text: string; spinner: string }
> = {
  primary: {
    bg: colors.primary,
    border: colors.primary,
    text: colors.textOnPrimary,
    spinner: colors.textOnPrimary,
  },
  secondary: {
    bg: 'transparent',
    border: colors.primary,
    text: colors.primary,
    spinner: colors.primary,
  },
  ghost: {
    bg: 'transparent',
    border: 'transparent',
    text: colors.textSecondary,
    spinner: colors.textSecondary,
  },
  danger: {
    bg: 'transparent',
    border: colors.danger,
    text: colors.danger,
    spinner: colors.danger,
  },
};
