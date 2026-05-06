import Ionicons from '@expo/vector-icons/Ionicons';
import type { Control, FieldErrors } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { VehicleFormInput, VehicleFormValues } from '../../validations/vehicle';
import { colors, radius, shadows, spacing, typography } from '../../theme';

type Props = {
  control: Control<VehicleFormInput, unknown, VehicleFormValues>;
  errors: FieldErrors<VehicleFormInput>;
  disabled?: boolean;
};

const PRESET_COLORS = [
  { id: 'White', hex: '#FFFFFF', ring: true },
  { id: 'Black', hex: '#171717', ring: false },
  { id: 'Silver', hex: '#D1D5DB', ring: false },
  { id: 'Blue', hex: '#1D4ED8', ring: false },
  { id: 'Red', hex: '#DC2626', ring: false },
] as const;

function colorMatchesPreset(value: string, presetId: string): boolean {
  return value.trim().toLowerCase() === presetId.toLowerCase();
}

export function VehicleFormFields({ control, errors, disabled }: Props) {
  return (
    <View style={styles.card}>
      <Text style={[styles.label, styles.labelFirst]}>Car Brand</Text>
      <Controller
        control={control}
        name="make"
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={[styles.inputShell, errors.make && styles.inputShellError]}>
            <TextInput
              style={styles.inputFlex}
              placeholder="Toyota"
              placeholderTextColor={colors.textPlaceholder}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              editable={!disabled}
            />
            <Ionicons name="pricetag-outline" size={20} color={colors.textPlaceholder} />
          </View>
        )}
      />
      {errors.make ? <Text style={styles.fieldError}>{errors.make.message}</Text> : null}

      <Text style={styles.label}>Car Model</Text>
      <Controller
        control={control}
        name="model"
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={[styles.inputShell, errors.model && styles.inputShellError]}>
            <Ionicons name="car-sport-outline" size={20} color={colors.textPlaceholder} />
            <TextInput
              style={styles.inputFlex}
              placeholder="Camry LE"
              placeholderTextColor={colors.textPlaceholder}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              editable={!disabled}
            />
          </View>
        )}
      />
      {errors.model ? <Text style={styles.fieldError}>{errors.model.message}</Text> : null}

      <Text style={styles.label}>Model year</Text>
      <Text style={styles.fieldHint}>Optional. Four digits, e.g. 2019.</Text>
      <Controller
        control={control}
        name="year"
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={[styles.inputShell, errors.year && styles.inputShellError]}>
            <Ionicons name="calendar-outline" size={20} color={colors.textPlaceholder} />
            <TextInput
              style={styles.inputFlex}
              placeholder="2019"
              placeholderTextColor={colors.textPlaceholder}
              keyboardType="number-pad"
              maxLength={4}
              onBlur={onBlur}
              onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, 4))}
              value={value}
              editable={!disabled}
            />
          </View>
        )}
      />
      {errors.year ? <Text style={styles.fieldError}>{errors.year.message}</Text> : null}

      <Text style={styles.label}>Vehicle Color</Text>
      <Controller
        control={control}
        name="color"
        render={({ field: { onChange, value } }) => (
          <View style={styles.swatchRow}>
            {PRESET_COLORS.map((c) => {
              const selected = colorMatchesPreset(value, c.id);
              const checkDark = c.hex.toUpperCase() === '#FFFFFF' || c.hex === '#D1D5DB';
              return (
                <Pressable
                  key={c.id}
                  style={({ pressed }) => [
                    styles.swatch,
                    { backgroundColor: c.hex },
                    c.ring && styles.swatchRing,
                    selected && styles.swatchSelected,
                    pressed && { opacity: 0.85 },
                  ]}
                  onPress={() => onChange(c.id)}
                  disabled={disabled}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={c.id}
                >
                  {selected ? (
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color={checkDark ? colors.textPrimary : colors.textOnPrimary}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}
      />
      {errors.color ? <Text style={styles.fieldError}>{errors.color.message}</Text> : null}

      <Text style={styles.label}>License Plate</Text>
      <Controller
        control={control}
        name="plate_number"
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={[styles.inputShell, errors.plate_number && styles.inputShellError]}>
            <Text style={styles.plateHash}>#</Text>
            <TextInput
              style={styles.inputFlex}
              placeholder="XYZ-9876"
              placeholderTextColor={colors.textPlaceholder}
              autoCapitalize="characters"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              editable={!disabled}
            />
          </View>
        )}
      />
      {errors.plate_number ? (
        <Text style={styles.fieldError}>{errors.plate_number.message}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderOnSurface,
    ...shadows.card,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  labelFirst: {
    marginTop: 0,
  },
  fieldHint: {
    ...typography.cardBody,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: -spacing.xs,
    marginBottom: spacing.sm,
  },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.canvasElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    minHeight: 52,
    gap: spacing.sm,
  },
  inputShellError: {
    borderColor: colors.danger,
  },
  inputFlex: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 17,
    fontWeight: '400',
    color: colors.textPrimary,
  },
  plateHash: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRing: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: colors.primary,
  },
  fieldError: {
    ...typography.cardBody,
    color: colors.danger,
    marginTop: spacing.xs,
  },
});
