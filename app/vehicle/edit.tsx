import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { VehicleFormFields } from '../../src/components/vehicles';
import { useGarageVehicles } from '../../src/hooks/useGarageVehicles';
import { colors, radius, spacing, typography } from '../../src/theme';
import { vehicleFormSchema } from '../../src/validations/vehicle';
import type { VehicleFormInput, VehicleFormValues } from '../../src/validations/vehicle';

function useVehicleId(): string | undefined {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  if (typeof id === 'string') return id;
  if (Array.isArray(id)) return id[0];
  return undefined;
}

function normalizeColorForForm(color: string | null | undefined): string {
  if (!color) return 'Black';
  const presets = ['White', 'Black', 'Silver', 'Blue', 'Red'] as const;
  const hit = presets.find((p) => p.toLowerCase() === color.trim().toLowerCase());
  if (hit) return hit;
  return color;
}

export default function VehicleEditScreen() {
  const vehicleId = useVehicleId();
  const { vehicles, updateVehicle, deleteVehicle, isLoading } = useGarageVehicles();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VehicleFormInput, unknown, VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      make: '',
      model: '',
      year: '',
      color: 'Black',
      plate_number: '',
    },
  });

  useEffect(() => {
    if (!vehicleId) {
      router.replace('/(tabs)/vehicles');
      return;
    }
    if (isLoading) return;
    const v = vehicles.find((x) => x.id === vehicleId);
    if (!v) {
      router.replace('/(tabs)/vehicles');
      return;
    }
    reset({
      make: v.make ?? '',
      model: v.model ?? '',
      year: v.year != null ? String(v.year) : '',
      color: normalizeColorForForm(v.color),
      plate_number: v.plate_number ?? '',
    });
  }, [vehicleId, vehicles, isLoading, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (!vehicleId) return;
    const result = await updateVehicle(vehicleId, values);
    if (result.ok) {
      router.back();
    }
  });

  const onDelete = () => {
    if (!vehicleId) return;
    Alert.alert('Delete vehicle', 'This will remove the vehicle from your garage.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            const result = await deleteVehicle(vehicleId);
            if (result.ok) {
              router.replace('/(tabs)/vehicles');
            }
          })();
        },
      },
    ]);
  };

  if (!vehicleId) {
    return null;
  }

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
          <VehicleFormFields control={control} errors={errors} disabled={isSubmitting} />
          <Pressable
            style={({ pressed }) => [
              styles.submit,
              (isSubmitting || pressed) && styles.submitPressed,
            ]}
            onPress={onSubmit}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Save changes"
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <View style={styles.submitInner}>
                <Ionicons name="save-outline" size={22} color={colors.textOnPrimary} />
                <Text style={styles.submitText}>Save Changes</Text>
              </View>
            )}
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.75 }]}
            onPress={onDelete}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Delete vehicle"
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
            <Text style={styles.deleteText}>Delete Vehicle</Text>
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
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    paddingTop: spacing.md,
  },
  submit: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    minHeight: 54,
    justifyContent: 'center',
  },
  submitPressed: {
    opacity: 0.9,
  },
  submitInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  submitText: {
    ...typography.authButton,
    color: colors.textOnPrimary,
  },
  deleteBtn: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  deleteText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.danger,
  },
});
