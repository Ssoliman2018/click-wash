import Ionicons from '@expo/vector-icons/Ionicons';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme';

type Props = {
  hint: string;
  onPress: () => void;
};

export function SubscribeReceiptPlaceholder({ hint, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.uploadZone, pressed && styles.uploadPressed]}
      accessibilityRole="button"
      accessibilityLabel="Upload receipt placeholder"
    >
      <Ionicons name="cloud-upload-outline" size={28} color={colors.primary} />
      <Text style={styles.uploadTitle}>Upload receipt</Text>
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
  uploadPressed: {
    opacity: 0.88,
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
