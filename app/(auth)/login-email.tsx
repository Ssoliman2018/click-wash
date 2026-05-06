import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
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
import { z } from 'zod';

import { signInWithEmailPassword } from '../../src/services/auth.service';
import { colors, radius, shadows, spacing, typography } from '../../src/theme';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});

type FormValues = z.infer<typeof schema>;

export default function LoginEmailScreen() {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    const result = await signInWithEmailPassword(values.email, values.password);
    if (!result.ok) {
      setSubmitError(result.error.message);
      return;
    }
    router.replace('/(tabs)/home');
  });

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.lead}>
            Sign in with the email and password you used to create your account.
          </Text>

          <Text style={styles.label}>Email</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[styles.input, errors.email ? styles.inputError : null]}
                placeholder="you@example.com"
                placeholderTextColor={colors.textPlaceholder}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                editable={!isSubmitting}
              />
            )}
          />
          {errors.email ? <Text style={styles.fieldError}>{errors.email.message}</Text> : null}

          <Text style={styles.label}>Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[styles.input, errors.password ? styles.inputError : null]}
                placeholder="Password"
                placeholderTextColor={colors.textPlaceholder}
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                editable={!isSubmitting}
              />
            )}
          />
          {errors.password ? <Text style={styles.fieldError}>{errors.password.message}</Text> : null}

          {submitError ? <Text style={styles.bannerError}>{submitError}</Text> : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              (isSubmitting || pressed) && styles.buttonPressed,
              isSubmitting && styles.buttonDisabled,
              shadows.card,
            ]}
            onPress={onSubmit}
            disabled={isSubmitting}
            accessibilityRole="button"
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.buttonText}>Sign in</Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Pressable onPress={() => router.replace('/login')} accessibilityRole="link">
              <Text style={styles.footerLink}>Use phone number instead</Text>
            </Pressable>
            <Pressable onPress={() => router.replace('/create-account')} accessibilityRole="link">
              <Text style={[styles.footerLink, styles.footerLinkSpaced]}>Create account</Text>
            </Pressable>
          </View>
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  lead: {
    ...typography.screenSubtitle,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  label: {
    ...typography.authFieldLabel,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  input: {
    ...typography.authInput,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 52,
    color: colors.textPrimary,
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
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    minHeight: 54,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  buttonDisabled: {
    opacity: 0.75,
  },
  buttonText: {
    ...typography.authButton,
    color: colors.textOnPrimary,
  },
  footer: {
    marginTop: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  footerLink: {
    ...typography.cardBody,
    fontWeight: '700',
    color: colors.primary,
  },
  footerLinkSpaced: {
    marginTop: spacing.xs,
  },
});
