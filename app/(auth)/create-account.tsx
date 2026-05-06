import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COMPOUND_OPTIONS } from '../../src/data/compounds.catalog';
import { signUpWithEmail } from '../../src/services/auth.service';
import { colors, radius, shadows, spacing, typography } from '../../src/theme';
import {
  createAccountFormSchema,
  type CreateAccountFormValues,
} from '../../src/validations/auth';

const DIAL_CODE = '+20';
const EG_LOCAL_DIGITS_MAX = 11;
const EG_NSN_MAX = 10;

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

function FieldShell({
  error,
  children,
}: {
  error?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.fieldShell, error ? styles.fieldShellError : null]}>{children}</View>
  );
}

export default function CreateAccountScreen() {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateAccountFormValues>({
    resolver: zodResolver(createAccountFormSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      compound: '',
      addressLine: '',
      password: '',
      confirmPassword: '',
    },
  });

  const compound = watch('compound');

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    const result = await signUpWithEmail({
      email: values.email,
      password: values.password,
      fullName: values.fullName,
      phone: values.phone,
      compound: values.compound,
      addressLine: values.addressLine,
    });

    if (!result.ok) {
      setSubmitError(result.error.message);
      return;
    }

    if (result.needsEmailVerification) {
      Alert.alert(
        'Confirm your email',
        'We sent a link to your inbox. After you confirm, sign in with email and password from the sign-in screen.',
        [{ text: 'OK', onPress: () => router.replace('/login-email') }],
      );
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
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Join Click Wash</Text>
            <Text style={styles.cardSubtitle}>
              Enter your details to schedule your first wash.
            </Text>

            <Text style={styles.label}>Full Name</Text>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, onBlur, value } }) => (
                <FieldShell error={Boolean(errors.fullName)}>
                  <Ionicons name="person-outline" size={20} color={colors.textPlaceholder} style={styles.fieldIcon} />
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="John Doe"
                    placeholderTextColor={colors.textPlaceholder}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="words"
                    editable={!isSubmitting}
                  />
                </FieldShell>
              )}
            />
            {errors.fullName ? <Text style={styles.fieldError}>{errors.fullName.message}</Text> : null}

            <Text style={styles.label}>Phone Number</Text>
            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <FieldShell error={Boolean(errors.phone)}>
                  <Pressable
                    style={styles.prefix}
                    onPress={() =>
                      Alert.alert('Country code', `${DIAL_CODE} is selected for Egyptian mobiles.`)
                    }
                  >
                    <Text style={styles.prefixText}>{DIAL_CODE}</Text>
                    <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                  </Pressable>
                  <View style={styles.prefixDivider} />
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="010 1234 5678"
                    placeholderTextColor={colors.textPlaceholder}
                    keyboardType="phone-pad"
                    onBlur={onBlur}
                    onChangeText={(t) => onChange(toFullPhone(t))}
                    value={toLocalDisplay(value)}
                    editable={!isSubmitting}
                  />
                  <Ionicons name="call-outline" size={20} color={colors.textPlaceholder} style={styles.fieldIconEnd} />
                </FieldShell>
              )}
            />
            {errors.phone ? <Text style={styles.fieldError}>{errors.phone.message}</Text> : null}

            <Text style={styles.label}>Email Address</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <FieldShell error={Boolean(errors.email)}>
                  <Ionicons name="mail-outline" size={20} color={colors.textPlaceholder} style={styles.fieldIcon} />
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="john@example.com"
                    placeholderTextColor={colors.textPlaceholder}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!isSubmitting}
                  />
                </FieldShell>
              )}
            />
            {errors.email ? <Text style={styles.fieldError}>{errors.email.message}</Text> : null}

            <Text style={styles.label}>Select Compound</Text>
            <Controller
              control={control}
              name="compound"
              render={({ field: { value } }) => (
                <Pressable
                  onPress={() => setPickerOpen(true)}
                  disabled={isSubmitting}
                  style={[
                    styles.fieldShell,
                    styles.compoundPress,
                    errors.compound ? styles.fieldShellError : null,
                  ]}
                >
                  <Ionicons name="business-outline" size={20} color={colors.textPlaceholder} style={styles.fieldIcon} />
                  <Text
                    style={[styles.compoundText, !value && styles.compoundPlaceholder]}
                    numberOfLines={1}
                  >
                    {value || 'Select compound'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={colors.textPlaceholder} />
                </Pressable>
              )}
            />
            {errors.compound ? <Text style={styles.fieldError}>{errors.compound.message}</Text> : null}

            <Text style={styles.label}>Full Address (Villa/Apt No.)</Text>
            <Controller
              control={control}
              name="addressLine"
              render={({ field: { onChange, onBlur, value } }) => (
                <FieldShell error={Boolean(errors.addressLine)}>
                  <Ionicons name="location-outline" size={20} color={colors.textPlaceholder} style={styles.fieldIcon} />
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="Villa 42, Phase 2"
                    placeholderTextColor={colors.textPlaceholder}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!isSubmitting}
                  />
                </FieldShell>
              )}
            />
            {errors.addressLine ? <Text style={styles.fieldError}>{errors.addressLine.message}</Text> : null}

            <Text style={styles.label}>Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <FieldShell error={Boolean(errors.password)}>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.textPlaceholder} style={styles.fieldIcon} />
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="At least 8 characters"
                    placeholderTextColor={colors.textPlaceholder}
                    secureTextEntry
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!isSubmitting}
                  />
                </FieldShell>
              )}
            />
            {errors.password ? <Text style={styles.fieldError}>{errors.password.message}</Text> : null}

            <Text style={styles.label}>Confirm Password</Text>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <FieldShell error={Boolean(errors.confirmPassword)}>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.textPlaceholder} style={styles.fieldIcon} />
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="Repeat password"
                    placeholderTextColor={colors.textPlaceholder}
                    secureTextEntry
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!isSubmitting}
                  />
                </FieldShell>
              )}
            />
            {errors.confirmPassword ? (
              <Text style={styles.fieldError}>{errors.confirmPassword.message}</Text>
            ) : null}

            {submitError ? <Text style={styles.bannerError}>{submitError}</Text> : null}

            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                (isSubmitting || pressed) && styles.primaryBtnPressed,
                isSubmitting && styles.primaryBtnDisabled,
                shadows.card,
              ]}
              onPress={onSubmit}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityLabel="Continue"
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.textOnPrimary} />
              ) : (
                <Text style={styles.primaryBtnText}>Continue</Text>
              )}
            </Pressable>

            <View style={styles.footer}>
              <Text style={styles.footerMuted}>Already have an account? </Text>
              <Pressable onPress={() => router.replace('/login-email')} accessibilityRole="link">
                <Text style={styles.footerLink}>Sign In</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={pickerOpen} animationType="fade" transparent>
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerOpen(false)} />
        <View style={styles.modalSheet}>
          <Text style={styles.modalTitle}>Select compound</Text>
          <FlatList
            data={[...COMPOUND_OPTIONS]}
            keyExtractor={(item) => item}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={({ pressed }) => [styles.modalRow, pressed && { opacity: 0.85 }]}
                onPress={() => {
                  setValue('compound', item, { shouldValidate: true, shouldDirty: true });
                  setPickerOpen(false);
                }}
              >
                <Text style={styles.modalRowText}>{item}</Text>
                {item === compound ? (
                  <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                ) : null}
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvasElevated,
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
    ...shadows.card,
  },
  cardTitle: {
    ...typography.screenTitle,
    fontSize: 22,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  cardSubtitle: {
    ...typography.screenSubtitle,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  label: {
    ...typography.authFieldLabel,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'none',
  },
  fieldShell: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    minHeight: 52,
    paddingRight: spacing.sm,
  },
  fieldShellError: {
    borderColor: colors.danger,
  },
  fieldIcon: {
    marginLeft: spacing.md,
  },
  fieldIconEnd: {
    marginRight: spacing.md,
  },
  fieldInput: {
    flex: 1,
    ...typography.authInput,
    color: colors.textPrimary,
    paddingVertical: 14,
    paddingHorizontal: spacing.sm,
  },
  prefix: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.md,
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
  compoundPress: {
    paddingVertical: 4,
  },
  compoundText: {
    flex: 1,
    ...typography.authInput,
    color: colors.textPrimary,
    paddingVertical: 12,
    paddingHorizontal: spacing.sm,
  },
  compoundPlaceholder: {
    color: colors.textPlaceholder,
  },
  fieldError: {
    ...typography.cardBody,
    color: colors.danger,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  bannerError: {
    ...typography.cardBody,
    color: colors.danger,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  primaryBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
  },
  primaryBtnPressed: {
    backgroundColor: colors.primaryPressed,
  },
  primaryBtnDisabled: {
    opacity: 0.75,
  },
  primaryBtnText: {
    ...typography.authButton,
    color: colors.textOnPrimary,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: spacing.xl,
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
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  modalSheet: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    top: '22%',
    maxHeight: '56%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadows.card,
  },
  modalTitle: {
    ...typography.headerTitle,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderOnSurface,
  },
  modalRowText: {
    ...typography.cardBody,
    color: colors.text,
    flex: 1,
  },
});
