import { StyleSheet, Text, View } from 'react-native';

import { PAYMENT_INSTRUCTIONS } from '../../data/subscribe.mock';
import { colors, spacing, typography } from '../../theme';

export function SubscribePaymentInstructions() {
  return (
    <>
      {PAYMENT_INSTRUCTIONS.map((line, i) => (
        <View key={i} style={[styles.instructionRow, i > 0 && styles.instructionGap]}>
          <Text style={styles.instructionIndex}>{i + 1}</Text>
          <Text style={styles.instructionText}>{line}</Text>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  instructionGap: {
    marginTop: spacing.md,
  },
  instructionIndex: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.primary,
    color: colors.textOnPrimary,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '700',
    fontSize: 12,
  },
  instructionText: {
    ...typography.cardBody,
    flex: 1,
    color: colors.textPrimary,
  },
});
