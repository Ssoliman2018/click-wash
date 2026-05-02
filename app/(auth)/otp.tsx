import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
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
import { env, isDevFixedOtpEnabled } from '../../src/lib/env';
import { sendOtp, verifyOtp } from '../../src/services/auth.service';
import { colors, radius, spacing, typography } from '../../src/theme';
import { z } from 'zod';
import { otpVerifyFormSchema } from '../../src/validations/auth';

type OtpFormValues = z.infer<typeof otpVerifyFormSchema>;

function usePhoneParam(): string | undefined {
  const { phone } = useLocalSearchParams<{ phone?: string | string[] }>();
  if (typeof phone === 'string') return phone;
  if (Array.isArray(phone)) return phone[0];
  return undefined;
}

export default function OtpScreen() {
  const phone = usePhoneParam();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpVerifyFormSchema),
    defaultValues: { code: '' },
  });

  useEffect(() => {
    if (env.useDummyAuth) {
      router.replace('/login');
      return;
    }
    if (!phone) {
      router.replace('/login');
    }
  }, [phone]);

  const onSubmit = handleSubmit(async (values) => {
    if (!phone) return;
    setSubmitError(null);
    const result = await verifyOtp(phone, values.code);
    if (!result.ok) {
      setSubmitError(result.error.message);
      return;
    }
    router.replace('/(tabs)/home');
  });

  const onResend = useCallback(async () => {
    if (!phone) return;
    setResendMessage(null);
    setSubmitError(null);
    setIsResending(true);
    if (isDevFixedOtpEnabled()) {
      setIsResending(false);
      reset({ code: '' });
      setResendMessage(`Dev mode: SMS not sent. Use code ${env.devFixedOtpCode}.`);
      return;
    }
    const result = await sendOtp(phone);
    setIsResending(false);
    if (!result.ok) {
      setResendMessage(result.error.message);
      return;
    }
    reset({ code: '' });
    setResendMessage('Code sent. Check your messages.');
  }, [phone, reset]);

  if (!phone) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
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
          <Text style={styles.title}>Enter code</Text>
          {isDevFixedOtpEnabled() ? (
            <Text style={styles.subtitle}>
              Dev mode (no SMS). Use test code{' '}
              <Text style={styles.phoneInline}>{env.devFixedOtpCode}</Text> for{' '}
              <Text style={styles.phoneInline}>{phone}</Text>.
            </Text>
          ) : (
            <Text style={styles.subtitle}>
              We sent a 6-digit code to{' '}
              <Text style={styles.phoneInline}>{phone}</Text>
            </Text>
          )}

          <Text style={styles.label}>Code</Text>
          <Controller
            control={control}
            name="code"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[styles.input, errors.code && styles.inputError]}
                placeholder="••••••"
                placeholderTextColor={colors.textPlaceholder}
                keyboardType="number-pad"
                maxLength={6}
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                onBlur={onBlur}
                onChangeText={(t) => onChange(t.replace(/\D/g, ''))}
                value={value}
                editable={!isSubmitting}
              />
            )}
          />
          {errors.code ? <Text style={styles.fieldError}>{errors.code.message}</Text> : null}
          {submitError ? <Text style={styles.bannerError}>{submitError}</Text> : null}
          {resendMessage ? <Text style={styles.resendInfo}>{resendMessage}</Text> : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              (isSubmitting || pressed) && styles.buttonPressed,
              isSubmitting && styles.buttonDisabled,
            ]}
            onPress={onSubmit}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Verify"
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.buttonText}>Verify</Text>
            )}
          </Pressable>

          <Pressable
            style={styles.resendWrap}
            onPress={onResend}
            disabled={isResending || isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Resend code"
          >
            {isResending ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <Text style={styles.resendText}>Resend code</Text>
            )}
          </Pressable>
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
    paddingBottom: spacing.xl,
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.screenSubtitle,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  phoneInline: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  label: {
    ...typography.authFieldLabel,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  input: {
    ...typography.authInput,
    letterSpacing: 8,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.borderOnSurface,
    borderRadius: radius.lg,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 52,
  },
  inputError: {
    borderColor: colors.danger,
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
  },
  resendInfo: {
    ...typography.cardBody,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  button: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonPressed: {
    opacity: 0.92,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    ...typography.authButton,
    color: colors.textOnPrimary,
  },
  resendWrap: {
    marginTop: spacing.lg,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  resendText: {
    ...typography.cardBody,
    color: colors.primary,
    fontWeight: '600',
  },
});
