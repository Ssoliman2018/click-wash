import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../src/components/common/AppButton';
import { AppInput } from '../../src/components/common/AppInput';
import { LoadingState } from '../../src/components/common/LoadingState';
import { HomeSurfaceCard } from '../../src/components/home';
import { useProfile } from '../../src/hooks/useProfile';
import { signOut } from '../../src/services/auth.service';
import { useAuthStore } from '../../src/store/auth.store';
import { colors, radius, shadows, spacing, tabBar, typography } from '../../src/theme';

function displayNameFromUser(user: {
  email?: string | null;
  phone?: string | null;
}): string {
  const email = user.email?.trim();
  if (email) {
    const local = email.split('@')[0];
    if (local) return local;
  }
  const phone = user.phone?.trim();
  if (phone) return phone;
  return 'Member';
}

function MenuRow({
  icon,
  label,
  subtitle,
  onPress,
  showChevron = true,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle?: string;
  onPress: () => void;
  showChevron?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.menuRow, pressed && styles.menuRowPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={styles.menuIconWrap}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <View style={styles.menuTextCol}>
        <Text style={styles.menuLabel}>{label}</Text>
        {subtitle ? <Text style={styles.menuSubtitle}>{subtitle}</Text> : null}
      </View>
      {showChevron ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      ) : null}
    </Pressable>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} selectable>
        {value}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id;
  const { profile, isLoading, saveDisplayName } = useProfile(userId);

  const [nameDraft, setNameDraft] = useState('');

  const headlineName = useMemo(() => {
    const fromProfile = profile?.full_name?.trim();
    if (fromProfile) return fromProfile;
    if (!user) return 'Member';
    return displayNameFromUser(user);
  }, [profile?.full_name, user]);

  useEffect(() => {
    setNameDraft(profile?.full_name ?? '');
  }, [profile?.full_name]);

  const emailLine = user?.email?.trim() ?? null;
  const phoneLine =
    profile?.phone?.trim() || user?.phone?.trim() || null;

  const onSaveName = useCallback(() => {
    if (!userId) return;
    void (async () => {
      try {
        await saveDisplayName.mutateAsync(nameDraft.trim() ? nameDraft.trim() : null);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Could not save name.';
        Alert.alert('Update failed', msg);
      }
    })();
  }, [userId, nameDraft, saveDisplayName]);

  const onSignOut = () => {
    Alert.alert('Sign out', 'You will need to sign in again to book washes.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            const result = await signOut();
            if (!result.ok) {
              Alert.alert('Sign out failed', result.error.message);
            }
          })();
        },
      },
    ]);
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
        <LoadingState message="Loading account…" />
      </SafeAreaView>
    );
  }

  if (isLoading && !profile) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
        <LoadingState message="Loading profile…" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.avatarRing}>
            <View style={styles.avatarInner}>
              <Ionicons name="person" size={40} color={colors.primary} />
            </View>
          </View>
          <Text style={styles.heroName}>{headlineName}</Text>
          <Text style={styles.heroHint}>Click Wash account</Text>
        </View>

        <Text style={styles.sectionLabel}>Account</Text>
        <HomeSurfaceCard>
          <InfoRow label="Email" value={emailLine ?? '—'} />
          <View style={styles.infoDivider} />
          <InfoRow label="Phone" value={phoneLine ?? '—'} />
        </HomeSurfaceCard>

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Display name</Text>
        <HomeSurfaceCard>
          <AppInput
            value={nameDraft}
            onChangeText={setNameDraft}
            placeholder="Your name"
            autoCapitalize="words"
            autoCorrect
            editable={!saveDisplayName.isPending}
          />
          <AppButton
            title="Save name"
            onPress={onSaveName}
            loading={saveDisplayName.isPending}
            style={styles.saveNameBtn}
          />
        </HomeSurfaceCard>

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Shortcuts</Text>
        <HomeSurfaceCard>
          <MenuRow
            icon="car-outline"
            label="My vehicles"
            subtitle="Garage & plates"
            onPress={() => router.push('/vehicles')}
          />
          <View style={styles.menuDivider} />
          <MenuRow
            icon="calendar-outline"
            label="Wash requests"
            subtitle="Track bookings"
            onPress={() => router.push('/requests')}
          />
          <View style={styles.menuDivider} />
          <MenuRow
            icon="card-outline"
            label="Subscription"
            subtitle="Plan & billing"
            onPress={() => router.push('/subscribe')}
          />
        </HomeSurfaceCard>

        <Pressable
          style={({ pressed }) => [styles.signOut, pressed && styles.signOutPressed]}
          onPress={onSignOut}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
        >
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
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
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    paddingTop: spacing.md,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.xs,
  },
  avatarRing: {
    padding: 3,
    borderRadius: 56,
    backgroundColor: colors.primaryMuted12,
    marginBottom: spacing.sm,
  },
  avatarInner: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
  },
  heroName: {
    ...typography.screenTitle,
    fontSize: 22,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  heroHint: {
    ...typography.cardBody,
    color: tabBar.headerSubtitle,
  },
  sectionLabel: {
    ...typography.authFieldLabel,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  sectionSpaced: {
    marginTop: spacing.xl,
  },
  infoRow: {
    paddingVertical: spacing.md,
    gap: spacing.xxs,
  },
  infoLabel: {
    ...typography.cardBody,
    color: colors.textMuted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  infoValue: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.text,
    fontSize: 16,
  },
  infoDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderOnSurface,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  menuRowPressed: {
    opacity: 0.88,
  },
  menuIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryMuted08,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: {
    flex: 1,
    gap: 2,
  },
  menuLabel: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.text,
  },
  menuSubtitle: {
    ...typography.cardBody,
    fontSize: 13,
    color: colors.textMuted,
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderOnSurface,
    marginLeft: 40 + spacing.md,
  },
  saveNameBtn: {
    marginTop: spacing.md,
  },
  signOut: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.dangerMuted12,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  signOutPressed: {
    opacity: 0.9,
  },
  signOutText: {
    ...typography.authButton,
    color: colors.danger,
  },
});
