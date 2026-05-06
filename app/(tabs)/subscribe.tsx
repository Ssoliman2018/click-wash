import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeSurfaceCard } from '../../src/components/home';
import {
  SubscribePaymentInstructions,
  SubscribeReceiptPlaceholder,
  SubscribeScheduleChips,
  SubscribeWalletMethodsRow,
} from '../../src/components/subscribe';
import {
  NEXT_BILLING_LABEL,
  PLAN_NAME,
  PLAN_PRICE_EGP,
  PLAN_TAGLINE,
  UPCOMING_WASHES,
  WASH_FREQUENCY_LABEL,
} from '../../src/data/subscribe.mock';
import { useSubscribeScreen } from '../../src/hooks/useSubscribeScreen';
import { isReceiptStorageConfigured } from '../../src/services/receipt-storage.service';
import { colors, radius, shadows, spacing, typography } from '../../src/theme';

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function PlanCardShell({ children }: { children: ReactNode }) {
  return <View style={[styles.planCard, shadows.card]}>{children}</View>;
}

function SubscribedContent({ paymentPendingReview }: { paymentPendingReview: boolean }) {
  return (
    <>
      {paymentPendingReview ? (
        <View style={[styles.pendingBanner, shadows.card]}>
          <Ionicons name="hourglass-outline" size={22} color={colors.primary} />
          <View style={styles.pendingBannerText}>
            <Text style={styles.pendingBannerTitle}>Payment pending review</Text>
            <Text style={styles.pendingBannerBody}>
              We’ve received your transfer. Activation usually completes within 24 hours after verification.
            </Text>
          </View>
        </View>
      ) : null}

      <PlanCardShell>
        <View style={styles.planHeaderRow}>
          <Text style={styles.planName}>{PLAN_NAME}</Text>
          <View style={styles.activePill}>
            <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
            <Text style={styles.activePillText}>Active</Text>
          </View>
        </View>
        <Text style={styles.planTagline}>{PLAN_TAGLINE}</Text>
        <View style={styles.priceBlock}>
          <Text style={styles.priceAmount}>{PLAN_PRICE_EGP}</Text>
          <Text style={styles.priceSuffix}> EGP / month</Text>
        </View>
        <View style={styles.planDivider} />
        <View style={styles.statsRow}>
          <View style={styles.statCol}>
            <View style={styles.statIconCircle}>
              <Ionicons name="sync-outline" size={22} color={colors.primary} />
            </View>
            <Text style={styles.statLabel}>Frequency</Text>
            <Text style={styles.statValue}>{WASH_FREQUENCY_LABEL}</Text>
          </View>
          <View style={styles.statCol}>
            <View style={styles.statIconCircle}>
              <Ionicons name="calendar-outline" size={22} color={colors.primary} />
            </View>
            <Text style={styles.statLabel}>Next Billing</Text>
            <Text style={styles.statValue}>{NEXT_BILLING_LABEL}</Text>
          </View>
        </View>
      </PlanCardShell>

      <View style={styles.sectionBlock}>
        <SectionTitle>Weekly Schedule</SectionTitle>
        <PlanCardShell>
          <Text style={styles.scheduleLead}>
            Your car will be cleaned on these designated days during the night.
          </Text>
          <SubscribeScheduleChips />
        </PlanCardShell>
      </View>

      <View style={styles.sectionBlock}>
        <SectionTitle>Upcoming Washes</SectionTitle>
        <View style={styles.upcomingList}>
          {UPCOMING_WASHES.map((wash) => (
            <View key={wash.id} style={[styles.upcomingCard, shadows.card]}>
              <View style={styles.upcomingIconWrap}>
                <Ionicons name="calendar" size={22} color={colors.textOnPrimary} />
              </View>
              <View style={styles.upcomingBody}>
                <Text style={styles.upcomingDay}>{wash.dayLabel}</Text>
                <View style={styles.upcomingTimeRow}>
                  <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.upcomingTime}>{wash.timeRange}</Text>
                </View>
              </View>
              <View style={styles.scheduledPill}>
                <Text style={styles.scheduledPillText}>Scheduled</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </>
  );
}

function UnsubscribedContent({
  onUploadReceipt,
  isUploading,
  receiptHint,
}: {
  onUploadReceipt: () => void;
  isUploading: boolean;
  receiptHint: string;
}) {
  return (
    <>
      <PlanCardShell>
        <Text style={styles.planName}>{PLAN_NAME}</Text>
        <Text style={styles.planTagline}>{PLAN_TAGLINE}</Text>
        <View style={styles.priceBlock}>
          <Text style={styles.priceAmount}>{PLAN_PRICE_EGP}</Text>
          <Text style={styles.priceSuffix}> EGP / month</Text>
        </View>
        <View style={styles.planDivider} />
        <View style={styles.perks}>
          <Text style={styles.perk}>✓ 3 washes / week on schedule</Text>
          <Text style={styles.perk}>✓ Priority booking window</Text>
          <Text style={styles.perk}>✓ Member support line</Text>
        </View>
      </PlanCardShell>

      <View style={styles.sectionBlock}>
        <SectionTitle>Weekly Schedule</SectionTitle>
        <PlanCardShell>
          <Text style={styles.scheduleLead}>
            Your car will be cleaned on these designated days during the night.
          </Text>
          <SubscribeScheduleChips />
        </PlanCardShell>
      </View>

      <View style={styles.sectionBlock}>
        <HomeSurfaceCard>
          <Text style={styles.bodyStrong}>Wallet transfer only</Text>
          <Text style={styles.bodyMuted}>We accept transfers via:</Text>
          <SubscribeWalletMethodsRow />
        </HomeSurfaceCard>
      </View>

      <View style={styles.sectionBlock}>
        <HomeSurfaceCard>
          <SubscribePaymentInstructions />
        </HomeSurfaceCard>
      </View>

      <View style={styles.sectionBlock}>
        <SubscribeReceiptPlaceholder
          onPress={onUploadReceipt}
          loading={isUploading}
          hint={receiptHint}
        />
      </View>

      <HomeSurfaceCard style={styles.pendingCard}>
        <View style={styles.pendingRow}>
          <Ionicons name="time-outline" size={22} color={colors.primary} />
          <View style={styles.pendingText}>
            <Text style={styles.pendingTitle}>Pending review</Text>
            <Text style={styles.pendingBody}>
              After you pay and upload a receipt, our team verifies your transfer before your plan goes active.
              You’ll see “Active” on the plan card once approved.
            </Text>
          </View>
        </View>
      </HomeSurfaceCard>
    </>
  );
}

function AwaitingAdminContent() {
  return (
    <>
      <View style={[styles.awaitingBanner, shadows.card]}>
        <Ionicons name="hourglass-outline" size={26} color={colors.primary} />
        <View style={styles.awaitingBannerText}>
          <Text style={styles.awaitingBannerTitle}>Waiting for activation</Text>
          <Text style={styles.awaitingBannerBody}>
            We received your receipt. An administrator will verify your payment and activate your subscription
            shortly. You’ll get full member benefits once your plan shows as Active.
          </Text>
        </View>
      </View>

      <PlanCardShell>
        <View style={styles.planHeaderRow}>
          <Text style={styles.planName}>{PLAN_NAME}</Text>
          <View style={styles.pendingActivationPill}>
            <Ionicons name="time-outline" size={16} color={colors.primaryPressed} />
            <Text style={styles.pendingActivationPillText}>Awaiting activation</Text>
          </View>
        </View>
        <Text style={styles.planTagline}>{PLAN_TAGLINE}</Text>
        <View style={styles.priceBlock}>
          <Text style={styles.priceAmount}>{PLAN_PRICE_EGP}</Text>
          <Text style={styles.priceSuffix}> EGP / month</Text>
        </View>
        <View style={styles.planDivider} />
        <View style={styles.perks}>
          <Text style={styles.perkMuted}>Your benefits unlock after admin approval.</Text>
        </View>
      </PlanCardShell>

      <View style={styles.sectionBlock}>
        <SectionTitle>Weekly Schedule</SectionTitle>
        <PlanCardShell>
          <Text style={styles.scheduleLead}>
            Your car will be cleaned on these designated days during the night.
          </Text>
          <SubscribeScheduleChips />
        </PlanCardShell>
      </View>

      <View style={styles.sectionBlock}>
        <SubscribeReceiptPlaceholder
          onPress={() => {}}
          disabled
          success
          hint=""
          successMessage="Receipt on file. No need to upload again unless we ask you to."
        />
      </View>
    </>
  );
}

export default function SubscribeScreen() {
  const {
    isLoading,
    isSubscribed,
    awaitingAdminActivation,
    pickAndUploadReceipt,
    isUploading,
  } = useSubscribeScreen();

  const receiptHint = isReceiptStorageConfigured()
    ? 'Tap to choose a photo or screenshot of your wallet transfer receipt (JPEG / PNG).'
    : 'Set EXPO_PUBLIC_SUPABASE_RECEIPT_BUCKET in your app environment to enable uploads to Supabase Storage.';

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Loading subscription" />
          </View>
        ) : isSubscribed ? (
          <SubscribedContent paymentPendingReview={false} />
        ) : awaitingAdminActivation ? (
          <AwaitingAdminContent />
        ) : (
          <UnsubscribedContent
            onUploadReceipt={pickAndUploadReceipt}
            isUploading={isUploading}
            receiptHint={receiptHint}
          />
        )}
        <View style={styles.footer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scroll: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.35,
    marginBottom: spacing.md,
  },
  sectionBlock: {
    marginTop: spacing.xl,
  },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
  },
  planHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  planName: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activePillText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  planTagline: {
    ...typography.cardBody,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
  },
  priceAmount: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: -1,
  },
  priceSuffix: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  planDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderOnSurface,
    marginBottom: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryMuted12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  scheduleLead: {
    ...typography.screenSubtitle,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  upcomingList: {
    gap: spacing.md,
  },
  upcomingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: spacing.md,
  },
  upcomingIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upcomingBody: {
    flex: 1,
    minWidth: 0,
  },
  upcomingDay: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  upcomingTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  upcomingTime: {
    ...typography.cardBody,
    color: colors.textSecondary,
  },
  scheduledPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryMuted12,
  },
  scheduledPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.35,
  },
  pendingBanner: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
    backgroundColor: colors.primaryMuted10,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primaryMuted20,
    marginBottom: spacing.lg,
  },
  pendingBannerText: {
    flex: 1,
  },
  pendingBannerTitle: {
    ...typography.headerTitle,
    color: colors.textPrimary,
  },
  pendingBannerBody: {
    ...typography.cardBody,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  perks: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  perk: {
    ...typography.cardBody,
    color: colors.textPrimary,
  },
  bodyStrong: {
    ...typography.headerTitle,
    fontSize: 16,
    color: colors.textPrimary,
  },
  bodyMuted: {
    ...typography.cardBody,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  pendingCard: {
    marginTop: spacing.xl,
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted08,
  },
  pendingRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  pendingText: {
    flex: 1,
    gap: spacing.xs,
  },
  pendingTitle: {
    ...typography.headerTitle,
    color: colors.textPrimary,
  },
  pendingBody: {
    ...typography.cardBody,
    color: colors.textSecondary,
  },
  footer: {
    height: spacing.lg,
  },
  loadingWrap: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  awaitingBanner: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
    backgroundColor: colors.primaryMuted10,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primaryMuted20,
    marginBottom: spacing.lg,
  },
  awaitingBannerText: {
    flex: 1,
  },
  awaitingBannerTitle: {
    ...typography.headerTitle,
    color: colors.textPrimary,
  },
  awaitingBannerBody: {
    ...typography.cardBody,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  pendingActivationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryMuted12,
  },
  pendingActivationPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryPressed,
  },
  perkMuted: {
    ...typography.cardBody,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});
