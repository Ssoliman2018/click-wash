import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { WALLET_METHODS } from '../../data/subscribe.mock';
import { colors, radius, spacing, typography } from '../../theme';

export function SubscribeWalletMethodsRow() {
  return (
    <View style={styles.walletRow}>
      {WALLET_METHODS.map((m) => (
        <View key={m} style={styles.walletPill}>
          <Ionicons name="wallet-outline" size={16} color={colors.primary} />
          <Text style={styles.walletPillText}>{m}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  walletRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  walletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.canvasElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  walletPillText: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
