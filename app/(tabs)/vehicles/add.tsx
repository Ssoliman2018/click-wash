import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from '@expo/vector-icons/Ionicons';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { router } from 'expo-router';
import { useCallback, useMemo, type ComponentProps } from 'react';
import { useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { VehicleFormFields } from '../../../src/components/vehicles';
import { useGarageVehicles } from '../../../src/hooks/useGarageVehicles';
import { colors, radius, spacing, typography } from '../../../src/theme';
import { vehicleFormSchema } from '../../../src/validations/vehicle';
import type { VehicleFormInput, VehicleFormValues } from '../../../src/validations/vehicle';

const defaultValues: VehicleFormInput = {
  make: '',
  model: '',
  year: '',
  color: 'Black',
  plate_number: '',
};

const SNAP_POINTS = ['90%'] as const;

export default function VehicleAddScreen() {
  const insets = useSafeAreaInsets();
  const { addVehicle } = useGarageVehicles();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VehicleFormInput, unknown, VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues,
  });

  const snapPoints = useMemo(() => [...SNAP_POINTS], []);

  const handleSheetClose = useCallback(() => {
    router.back();
  }, []);

  const renderBackdrop = useCallback(
    (props: ComponentProps<typeof BottomSheetBackdrop>) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.42}
        pressBehavior="close"
      />
    ),
    [],
  );

  const onSubmit = handleSubmit((values) => {
    const result = addVehicle(values);
    if (result.ok) {
      router.back();
    }
  });

  const formBody = (
    <>
      <Text style={styles.sheetTitle}>Add Vehicle</Text>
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
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.webSafe} edges={['bottom', 'left', 'right', 'top']}>
        <KeyboardAvoidingView style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {formBody}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root} accessibilityViewIsModal>
      <BottomSheet
        index={0}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        enablePanDownToClose
        topInset={insets.top}
        bottomInset={insets.bottom}
        onClose={handleSheetClose}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.handleIndicator}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
      >
        <BottomSheetScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {formBody}
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  flex: {
    flex: 1,
  },
  webSafe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  sheetBackground: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  handleIndicator: {
    width: 40,
    backgroundColor: colors.borderOnSurface,
  },
  sheetTitle: {
    ...typography.headerTitle,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  scroll: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    paddingTop: spacing.sm,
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
