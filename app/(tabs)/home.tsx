import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeScreenSkeleton } from '../../src/components/home';
import { HOME_REQUEST_STATUS_PRESENTATION } from '../../src/data/homeRequestStatusPresentation';
import { useHomeScreenData } from '../../src/hooks/useHomeScreenData';
import type { HomeQuickAction, HomeRequestPreview } from '../../src/types/homeScreen';
import { colors, radius, shadows, spacing, typography } from '../../src/theme';

const heroCarImage = require('../../src/assets/images/visily-image.png');

/** Left-to-right alpha steps inside the overlay strip (simulates a soft blue fade). */
const HERO_OVERLAY_ALPHAS = [0.78, 0.66, 0.54, 0.42, 0.3, 0.2, 0.12, 0.06, 0.02, 0];

const RECENT_IMG_1 =
  'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=200&auto=format&fit=crop&q=70';
const RECENT_IMG_2 =
  'https://images.unsplash.com/photo-1520340358204-ebcdf2d3e938?w=200&auto=format&fit=crop&q=70';

function timeGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const SHORTCUT_ROUTES: Record<string, string> = {
  extra: '/request/extra-services',
  schedule: '/request/create',
  billing: '/subscribe',
  vehicles: '/vehicles',
};

const SHORTCUT_ICON_COLORS: Record<string, string> = {
  extra: colors.primary,
  schedule: '#CA8A04',
  billing: '#38BDF8',
  vehicles: '#38BDF8',
};

const SHORTCUT_CIRCLE_BG: Record<string, string> = {
  extra: 'rgba(59, 130, 246, 0.14)',
  schedule: 'rgba(234, 179, 8, 0.2)',
  billing: 'rgba(56, 189, 248, 0.18)',
  vehicles: 'rgba(56, 189, 248, 0.18)',
};

function ServiceShortcut({
  action,
  onPress,
}: {
  action: HomeQuickAction;
  onPress: () => void;
}) {
  const tint = SHORTCUT_ICON_COLORS[action.id] ?? colors.primary;
  return (
    <Pressable
      style={({ pressed }) => [styles.shortcutItem, pressed && styles.shortcutPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={action.title}
    >
      <View
        style={[
          styles.shortcutCircle,
          { backgroundColor: SHORTCUT_CIRCLE_BG[action.id] ?? 'rgba(59, 130, 246, 0.12)' },
        ]}
      >
        <Ionicons
          name={action.icon as keyof typeof Ionicons.glyphMap}
          size={24}
          color={tint}
        />
      </View>
      <Text style={styles.shortcutLabel} numberOfLines={2}>
        {action.title}
      </Text>
    </Pressable>
  );
}

function RecentRow({
  item,
  imageUri,
}: {
  item: HomeRequestPreview;
  imageUri: string;
}) {
  const title = item.serviceTitle ?? item.vehicleLabel;
  const meta = `${item.scheduledLabel} • ${item.vehicleLabel}`;
  const pill =
    item.listPill === 'scheduled'
      ? { label: 'Scheduled', fg: colors.primary, bg: colors.primaryMuted12, bordered: false as const }
      : item.listPill === 'completed'
        ? {
            label: 'Completed',
            fg: colors.textSecondary,
            bg: colors.surface,
            bordered: true as const,
          }
        : (() => {
            const t = HOME_REQUEST_STATUS_PRESENTATION[item.status];
            return { label: t.label, fg: t.fg, bg: t.bg, bordered: false as const };
          })();

  return (
    <View style={[styles.recentCard, shadows.card]}>
      <Image source={{ uri: imageUri }} style={styles.recentThumb} accessibilityIgnoresInvertColors />
      <View style={styles.recentBody}>
        <Text style={styles.recentTitle}>{title}</Text>
        <Text style={styles.recentMeta}>{meta}</Text>
      </View>
      <View
        style={[
          styles.recentPill,
          { backgroundColor: pill.bg },
          pill.bordered && styles.recentPillOutline,
        ]}
      >
        <Text style={[styles.recentPillText, { color: pill.fg }]}>{pill.label}</Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const { isLoading, data } = useHomeScreenData();

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <HomeScreenSkeleton />
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.emptyFull}>
          <Ionicons name="alert-circle-outline" size={40} color={colors.textSecondary} />
          <Text style={styles.emptyTitle}>Couldn’t load your dashboard</Text>
          <Text style={styles.emptyBody}>Pull to refresh when this is wired to your API.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const {
    greeting,
    locationLine,
    upcomingHero,
    serviceShortcuts,
    recentRequests,
    promo,
  } = data;

  const greetingLine = `${timeGreeting()}, ${greeting.displayName} 👋`;
  const recentImages = [RECENT_IMG_1, RECENT_IMG_2];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerTextBlock}>
            <Text style={styles.greetingLine}>{greetingLine}</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.locationText}>{locationLine}</Text>
            </View>
          </View>
          <Pressable
            style={styles.bellWrap}
            onPress={() => {}}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
          >
            <Ionicons name="notifications-outline" size={24} color={colors.textPrimary} />
            <View style={styles.bellDot} />
          </Pressable>
        </View>

        {upcomingHero ? (
          <View style={[styles.heroCardOuter, shadows.card]}>
            <ImageBackground
              source={heroCarImage}
              style={styles.heroImageBg}
              imageStyle={styles.heroImageStyle}
              accessibilityLabel={`Upcoming wash ${upcomingHero.dayLabel}, ${upcomingHero.timeRange}`}
            >
              <View style={styles.heroOverlayStrip} pointerEvents="none">
                {HERO_OVERLAY_ALPHAS.map((a, i) => (
                  <View
                    key={i}
                    style={[
                      styles.heroOverlaySegment,
                      { backgroundColor: `rgba(56, 189, 248, ${a})` },
                    ]}
                  />
                ))}
              </View>
              <View style={styles.heroInner}>
                <View style={styles.heroTopRow}>
                  <View style={styles.heroPill}>
                    <Text style={styles.heroPillText}>Upcoming Schedule</Text>
                  </View>
                  <View style={styles.heroMiniCar}>
                    <Ionicons name="car-sport" size={20} color={colors.primary} />
                  </View>
                </View>
                <View style={styles.heroBottomBlock}>
                  <View style={styles.heroCopy}>
                    <Text style={styles.heroDay}>{upcomingHero.dayLabel}</Text>
                    <Text style={styles.heroTime}>{upcomingHero.timeRange}</Text>
                    <View style={styles.heroServiceRow}>
                      <Ionicons name="star-outline" size={16} color="#A5B4FC" />
                      <Text style={styles.heroService}>{upcomingHero.serviceName}</Text>
                    </View>
                  </View>
                  <Pressable
                    style={({ pressed }) => [styles.heroCta, pressed && { opacity: 0.92 }]}
                    onPress={() => router.push('/request/create')}
                    accessibilityRole="button"
                    accessibilityLabel="View schedule details"
                  >
                    <Text style={styles.heroCtaText}>View Details</Text>
                  </Pressable>
                </View>
              </View>
            </ImageBackground>
          </View>
        ) : null}

        <View style={styles.shortcutsRow}>
          {serviceShortcuts.map((action) => (
            <ServiceShortcut
              key={action.id}
              action={action}
              onPress={() => {
                const path = SHORTCUT_ROUTES[action.id];
                if (path) router.push(path as Href);
              }}
            />
          ))}
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent & Upcoming</Text>
          <Pressable onPress={() => router.push('/requests')} accessibilityRole="link">
            <Text style={styles.sectionAction}>See All</Text>
          </Pressable>
        </View>

        {recentRequests.length === 0 ? (
          <View style={[styles.recentCard, styles.recentEmpty, shadows.card]}>
            <Text style={styles.recentEmptyText}>No washes yet — book your first service.</Text>
          </View>
        ) : (
          <View style={styles.recentList}>
            {recentRequests.map((item, index) => (
              <RecentRow
                key={item.id}
                item={item}
                imageUri={recentImages[index % recentImages.length] ?? RECENT_IMG_1}
              />
            ))}
          </View>
        )}

        {promo ? (
          <Pressable
            style={[styles.promoCard, shadows.card]}
            onPress={() => router.push('/subscribe')}
            accessibilityRole="button"
            accessibilityLabel={`${promo.title}. ${promo.body}`}
          >
            <View style={styles.promoIconCircle}>
              <Ionicons name="sparkles" size={22} color={colors.primary} />
            </View>
            <View style={styles.promoTextCol}>
              <Text style={styles.promoTitle}>{promo.title}</Text>
              <Text style={styles.promoBody}>{promo.body}</Text>
            </View>
            <View style={styles.promoChevron}>
              <Ionicons name="chevron-forward" size={22} color={colors.textOnPrimary} />
            </View>
          </Pressable>
        ) : null}

        <View style={styles.footerSpacer} />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerTextBlock: {
    flex: 1,
    paddingRight: spacing.md,
  },
  greetingLine: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  locationText: {
    ...typography.cardBody,
    color: colors.textSecondary,
  },
  bellWrap: {
    padding: spacing.sm,
    marginTop: -spacing.xs,
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    borderWidth: 2,
    borderColor: colors.canvas,
  },
  heroCardOuter: {
    borderRadius: radius.xl,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    backgroundColor: colors.surfaceMuted,
  },
  heroImageBg: {
    minHeight: 232,
    width: '100%',
    justifyContent: 'space-between',
  },
  heroImageStyle: {
    resizeMode: 'cover',
  },
  heroOverlayStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '72%',
    flexDirection: 'row',
  },
  heroOverlaySegment: {
    flex: 1,
    height: '100%',
  },
  heroInner: {
    flex: 1,
    padding: spacing.card,
    justifyContent: 'space-between',
    minHeight: 232,
    zIndex: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  heroPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  heroPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textOnPrimary,
    letterSpacing: 0.2,
  },
  heroMiniCar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.95)',
    backgroundColor: '#FCE7F3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  heroBottomBlock: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: spacing.sm,
  },
  heroDay: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.textOnPrimary,
    letterSpacing: -0.6,
    textShadowColor: 'rgba(15, 23, 42, 0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  heroTime: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textOnPrimary,
    marginTop: spacing.xs,
    textShadowColor: 'rgba(15, 23, 42, 0.22)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  heroServiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
  },
  heroService: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textOnPrimary,
    textShadowColor: 'rgba(15, 23, 42, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  heroCta: {
    flexShrink: 0,
    backgroundColor: colors.textOnPrimary,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderRadius: radius.pill,
  },
  heroCtaText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0891B2',
  },
  shortcutsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.xs,
  },
  shortcutItem: {
    width: '22%',
    maxWidth: 88,
    alignItems: 'center',
  },
  shortcutPressed: {
    opacity: 0.85,
  },
  shortcutCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  shortcutLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  sectionAction: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
  recentList: {
    gap: spacing.md,
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  recentThumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.canvasElevated,
  },
  recentBody: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  recentMeta: {
    ...typography.cardBody,
    color: colors.textSecondary,
    marginTop: 2,
  },
  recentPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  recentPillOutline: {
    borderWidth: 1,
    borderColor: colors.borderOnSurface,
  },
  recentPillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.35,
  },
  recentEmpty: {
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  recentEmptyText: {
    ...typography.cardBody,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  promoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryMuted08,
    borderWidth: 1,
    borderColor: colors.primaryMuted20,
    gap: spacing.md,
  },
  promoIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTextCol: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  promoBody: {
    ...typography.screenSubtitle,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  promoChevron: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerSpacer: {
    height: spacing.lg,
  },
  emptyFull: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.placeholderTitle,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyBody: {
    ...typography.cardBody,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
