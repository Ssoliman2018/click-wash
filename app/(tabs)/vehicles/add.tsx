import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { VehicleFormFields } from '../../../src/components/vehicles';
import { useGarageVehicles } from '../../../src/hooks/useGarageVehicles';
import { isVehiclePhotoStorageConfigured } from '../../../src/services/vehicle-photo.service';
import { colors, radius, shadows, spacing, typography } from '../../../src/theme';
import type { VehicleSide } from '../../../src/types';
import {
  vehicleFormSchema,
  VEHICLE_SIDE_LABELS,
  VEHICLE_SIDES,
  type VehicleFormInput,
  type VehicleFormValues,
} from '../../../src/validations/vehicle';

const defaultValues: VehicleFormInput = {
  make: '',
  model: '',
  year: '',
  color: 'Black',
  plate_number: '',
};

type PickedImage = {
  uri: string;
  mimeType?: string;
  name?: string;
};

const SIDE_ROWS: readonly [readonly VehicleSide[], readonly VehicleSide[]] = [
  ['front', 'rear'],
  ['left', 'right'],
];

export default function VehicleAddScreen() {
  const { addVehicle } = useGarageVehicles();
  const [sideImages, setSideImages] = useState<Partial<Record<VehicleSide, PickedImage>>>({});

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VehicleFormInput, unknown, VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues,
  });

  const pickImage = async (side: VehicleSide) => {
    if (!isVehiclePhotoStorageConfigured()) {
      Alert.alert(
        'Photos unavailable',
        'Set EXPO_PUBLIC_SUPABASE_VEHICLE_BUCKET in your environment (e.g. vehicle-uploads) to match your Supabase bucket, then apply the vehicle photo storage migration.',
      );
      return;
    }

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission needed',
        'Allow photo library access to add pictures of your car.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: false,
      quality: 0.88,
    });

    if (result.canceled) return;
    const asset = result.assets[0];
    setSideImages((prev) => ({
      ...prev,
      [side]: {
        uri: asset.uri,
        mimeType: asset.mimeType ?? 'image/jpeg',
        name: asset.fileName ?? `${side}.jpg`,
      },
    }));
  };

  const clearSide = (side: VehicleSide) => {
    setSideImages((prev) => {
      const next = { ...prev };
      delete next[side];
      return next;
    });
  };

  const onSubmit = handleSubmit(async (values) => {
    const hasPhotos = VEHICLE_SIDES.some((s) => sideImages[s]?.uri);
    const result = await addVehicle(values, hasPhotos ? sideImages : null);
    if (!result.ok) {
      Alert.alert('Could not save', result.error.message);
      return;
    }
    if ('photoNote' in result && result.photoNote) {
      Alert.alert('Vehicle saved', result.photoNote);
    }
    router.back();
  });

  const photoConfigured = isVehiclePhotoStorageConfigured();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right', 'top']}>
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
          <Text style={styles.title}>Add Vehicle</Text>

          <Text style={styles.sectionLabel}>Exterior photos (optional)</Text>
          <Text style={styles.photoHint}>
            {photoConfigured
              ? 'Add up to four angles. Garage uses the front photo as the thumbnail when available.'
              : 'Configure the vehicle bucket in .env to enable uploads.'}
          </Text>

          {SIDE_ROWS.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.sideRow}>
              {row.map((side) => {
                const picked = sideImages[side];
                return (
                  <View key={side} style={styles.sideCellWrap}>
                    <Pressable
                      onPress={() => pickImage(side)}
                      disabled={isSubmitting}
                      style={({ pressed }) => [
                        styles.sideCell,
                        pressed && !isSubmitting && styles.sideCellPressed,
                        isSubmitting && styles.sideCellDisabled,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`${VEHICLE_SIDE_LABELS[side]}: ${
                        picked ? 'change photo' : 'add photo'
                      }`}
                    >
                      <Text style={styles.sideLabel}>{VEHICLE_SIDE_LABELS[side]}</Text>
                      {picked ? (
                        <Image
                          source={{ uri: picked.uri }}
                          style={styles.sidePreview}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={styles.sidePlaceholder}>
                          <Ionicons name="camera-outline" size={28} color={colors.primary} />
                          <Text style={styles.sidePlaceholderText}>Tap to add</Text>
                        </View>
                      )}
                    </Pressable>
                    {picked ? (
                      <Pressable
                        onPress={() => clearSide(side)}
                        disabled={isSubmitting}
                        style={styles.clearSide}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${VEHICLE_SIDE_LABELS[side]} photo`}
                      >
                        <Text style={styles.clearSideText}>Remove</Text>
                      </Pressable>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ))}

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
  title: {
    ...typography.headerTitle,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  sectionLabel: {
    ...typography.authFieldLabel,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  photoHint: {
    ...typography.cardBody,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  sideRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  sideCellWrap: {
    flex: 1,
    minWidth: 0,
  },
  sideCell: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderOnSurface,
    backgroundColor: colors.surface,
    ...shadows.card,
    minHeight: 140,
  },
  sideCellPressed: {
    opacity: 0.92,
  },
  sideCellDisabled: {
    opacity: 0.6,
  },
  sideLabel: {
    ...typography.cardBody,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  sidePreview: {
    width: '100%',
    height: 112,
  },
  sidePlaceholder: {
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.canvasElevated,
  },
  sidePlaceholderText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  clearSide: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    paddingVertical: 2,
  },
  clearSideText: {
    ...typography.cardBody,
    fontSize: 13,
    color: colors.danger,
    fontWeight: '600',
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
});
