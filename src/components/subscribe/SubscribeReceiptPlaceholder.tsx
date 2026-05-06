import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme';

type Props = {
  hint: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** After successful upload — read-only success state. */
  success?: boolean;
  successMessage?: string;
};

export function SubscribeReceiptPlaceholder({
  hint,
  onPress,
  disabled = false,
  loading = false,
  success = false,
  successMessage = 'Receipt uploaded. Waiting for our team to activate your plan.',
}: Props) {
  if (success) {
    return (
      <View style={[styles.uploadZone, styles.uploadZoneSuccess]} accessibilityRole="text">
        <Ionicons name="checkmark-circle" size={32} color={colors.success} />
        <Text style={styles.uploadTitle}>Receipt received</Text>
        <Text style={styles.uploadHint}>{successMessage}</Text>
      </View>
    );
  }

  const busy = loading || disabled;

  return (
    <Pressable
      onPress={busy ? undefined : onPress}
      disabled={busy}
      style={({ pressed }) => [
        styles.uploadZone,
        pressed && !busy && styles.uploadPressed,
        busy && styles.uploadDisabled,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Upload receipt"
      accessibilityState={{ disabled: busy }}
    >
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <Ionicons name="cloud-upload-outline" size={28} color={colors.primary} />
      )}
      <Text style={styles.uploadTitle}>{loading ? 'Uploading…' : 'Upload receipt'}</Text>
      <Text style={styles.uploadHint}>{hint}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  uploadZone: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderStyle: Platform.OS === 'ios' ? 'solid' : 'dashed',
    borderRadius: radius.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    backgroundColor: colors.canvasElevated,
    gap: spacing.sm,
  },
  uploadZoneSuccess: {
    borderColor: colors.success,
    backgroundColor: colors.successMuted,
    borderStyle: 'solid',
  },
  uploadPressed: {
    opacity: 0.88,
  },
  uploadDisabled: {
    opacity: 0.65,
  },
  uploadTitle: {
    ...typography.headerTitle,
    color: colors.textPrimary,
  },
  uploadHint: {
    ...typography.cardBody,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
