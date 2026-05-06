import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { env } from '../../src/lib/env';
import { sendOtp, signInDummy } from '../../src/services/auth.service';
import { colors, radius, shadows, spacing, typography } from '../../src/theme';
import { loginPhoneFormSchema } from '../../src/validations/auth';

const DIAL_CODE = '+20';
/** Domestic mobile with trunk: 01 + 9 digits = 11 digits max before stripping the leading 0. */
const EG_LOCAL_DIGITS_MAX = 11;
/** National significant number after +20 (10 digits, mobile starts with 1). */
const EG_NSN_MAX = 10;

type LoginFormValues = { phone: string };

function digitsOnly(s: string): string {
  return s.replace(/\D/g, '');
}

function toLocalDisplay(full: string): string {
  if (!full) return '';
  if (full.startsWith(DIAL_CODE)) return full.slice(DIAL_CODE.length);
  return digitsOnly(full);
}

function toFullPhone(localDigits: string): string {
  const raw = digitsOnly(localDigits).slice(0, EG_LOCAL_DIGITS_MAX);
  const national = raw.replace(/^0+/, '').slice(0, EG_NSN_MAX);
  return `${DIAL_CODE}${national}`;
}

export default function LoginScreen() {
  const useDummyAuth = env.useDummyAuth;
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [demoSubmitting, setDemoSubmitting] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginPhoneFormSchema),
    defaultValues: { phone: '' },
  });

  const onDummyContinue = async () => {
    setSubmitError(null);
    setDemoSubmitting(true);
    const result = await signInDummy();
    setDemoSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.error.message);
      return;
    }
    router.replace('/(tabs)/home');
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    const result = await sendOtp(values.phone);
    if (!result.ok) {
      setSubmitError(result.error.message);
      return;
    }
    router.push({ pathname: '/otp', params: { phone: result.phone } });
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Ionicons name="water" size={22} color={colors.textOnPrimary} />
            </View>
            <Text style={styles.brandName}>Click Wash</Text>
          </View>

          <View style={styles.heroCircle}>
            <Ionicons name="car-sport" size={56} color={colors.primary} />
          </View>

          <Text style={styles.title}>Welcome Back</Text>
          {useDummyAuth ? (
            <Text style={styles.subtitle}>
              Demo sign-in (no SMS). Uses anonymous Supabase auth unless you set dummy email and
              password in env.
            </Text>
          ) : (
            <Text style={styles.subtitle}>
              Sign in with your phone number to continue washing.
            </Text>
          )}

          {useDummyAuth ? null : (
            <>
              <Text style={styles.label}>Phone Number</Text>
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.phoneShell,
                      errors.phone ? styles.phoneShellError : null,
                    ]}
                  >
                    <Pressable
                      style={styles.prefix}
                      onPress={() =>
                        Alert.alert('Country code', `${DIAL_CODE} is selected. More regions coming soon.`)
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`Country code ${DIAL_CODE}, change country`}
                    >
                      <Text style={styles.prefixText}>{DIAL_CODE}</Text>
                      <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                    </Pressable>
                    <View style={styles.prefixDivider} />
                    <TextInput
                      style={styles.phoneInput}
                      placeholder="010 1234 5678"
                      placeholderTextColor={colors.textPlaceholder}
                      keyboardType="phone-pad"
                      autoComplete="tel"
                      textContentType="telephoneNumber"
                      onBlur={onBlur}
                      onChangeText={(t) => onChange(toFullPhone(t))}
                      value={toLocalDisplay(value)}
                      editable={!isSubmitting}
                    />
                    <View style={styles.inputIcon}>
                      <Ionicons name="call-outline" size={20} color={colors.textPlaceholder} />
                    </View>
                  </View>
                )}
              />
              {errors.phone ? <Text style={styles.fieldError}>{errors.phone.message}</Text> : null}
            </>
          )}
          {submitError ? <Text style={styles.bannerError}>{submitError}</Text> : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              ((useDummyAuth ? demoSubmitting : isSubmitting) || pressed) && styles.buttonPressed,
              (useDummyAuth ? demoSubmitting : isSubmitting) && styles.buttonDisabled,
              shadows.card,
            ]}
            onPress={useDummyAuth ? onDummyContinue : onSubmit}
            disabled={useDummyAuth ? demoSubmitting : isSubmitting}
            accessibilityRole="button"
            accessibilityLabel={useDummyAuth ? 'Continue as demo' : 'Send code'}
          >
            {useDummyAuth ? (
              demoSubmitting ? (
                <ActivityIndicator color={colors.textOnPrimary} />
              ) : (
                <Text style={styles.buttonText}>Continue as demo</Text>
              )
            ) : isSubmitting ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.buttonText}>Send Code</Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerMuted}>Don’t have an account? </Text>
            <Pressable
              onPress={() => router.push('/create-account')}
              accessibilityRole="link"
              accessibilityLabel="Create account"
            >
              <Text style={styles.footerLink}>Create Account</Text>
            </Pressable>
          </View>

          {useDummyAuth ? null : (
            <Pressable
              style={styles.emailLinkWrap}
              onPress={() => router.push('/login-email')}
              accessibilityRole="link"
              accessibilityLabel="Sign in with email"
            >
              <Text style={styles.emailLink}>Sign in with email instead</Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: -0.3,
  },
  heroCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.primaryMuted12,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.screenSubtitle,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  label: {
    ...typography.authFieldLabel,
    color: colors.textPrimary,
    textTransform: 'none',
    letterSpacing: 0.2,
    marginBottom: spacing.sm,
  },
  phoneShell: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    minHeight: 52,
    paddingRight: spacing.sm,
  },
  phoneShellError: {
    borderColor: colors.danger,
  },
  prefix: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  prefixText: {
    ...typography.authInput,
    color: colors.textPrimary,
  },
  prefixDivider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  phoneInput: {
    flex: 1,
    ...typography.authInput,
    color: colors.textPrimary,
    paddingVertical: 14,
    paddingRight: spacing.xs,
  },
  inputIcon: {
    paddingHorizontal: spacing.xs,
  },
  fieldError: {
    ...typography.cardBody,
    color: colors.danger,
    marginTop: spacing.xs,
  },
  bannerError: {
    ...typography.cardBody,
    color: colors.danger,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    ...typography.authButton,
    color: colors.textOnPrimary,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  footerMuted: {
    ...typography.cardBody,
    color: colors.textSecondary,
  },
  footerLink: {
    ...typography.cardBody,
    fontWeight: '700',
    color: colors.primary,
  },
  emailLinkWrap: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  emailLink: {
    ...typography.cardBody,
    fontWeight: '600',
    color: colors.primary,
  },
});
