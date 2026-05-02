import { forwardRef } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '../../theme';

type Props = TextInputProps & {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
};

export const AppInput = forwardRef<TextInput, Props>(function AppInput(
  { label, error, containerStyle, inputStyle, style, ...rest },
  ref,
) {
  return (
    <View style={containerStyle}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={ref}
        placeholderTextColor={colors.textPlaceholder}
        style={[styles.input, error ? styles.inputError : null, inputStyle, style]}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  label: {
    ...typography.authFieldLabel,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  input: {
    ...typography.authInput,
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
  error: {
    ...typography.cardBody,
    color: colors.danger,
    marginTop: spacing.xs,
  },
});
