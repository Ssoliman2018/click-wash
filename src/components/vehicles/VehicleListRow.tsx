import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Vehicle } from '../../types';
import { vehicleDisplayImageUrl, vehicleListTitle } from '../../validations/vehicle';
import { colors, radius, shadows, spacing, typography } from '../../theme';

type Props = { vehicle: Vehicle };

function goDetails(vehicle: Vehicle) {
  router.push({ pathname: '/vehicle/details', params: { id: vehicle.id } });
}

export function VehicleListRow({ vehicle }: Props) {
  const title = vehicleListTitle(vehicle);
  const plate = vehicle.plate_number ?? '—';
  const year = vehicle.year != null ? String(vehicle.year) : '—';
  const colorName = vehicle.color ?? '—';
  const dotColor = vehicle.color_hex ?? colors.textPlaceholder;
  const imageUri = vehicleDisplayImageUrl(vehicle);

  return (
    <View style={[styles.card, shadows.card]}>
      <View style={styles.cardTop}>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.thumb}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]}>
            <Ionicons name="car-sport-outline" size={26} color={colors.primary} />
          </View>
        )}
        <View style={styles.cardMain}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <Pressable
              hitSlop={12}
              style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.65 }]}
              onPress={() =>
                Alert.alert(title, undefined, [
                  { text: 'View details', onPress: () => goDetails(vehicle) },
                  { text: 'Cancel', style: 'cancel' },
                ])
              }
              accessibilityRole="button"
              accessibilityLabel="Vehicle options"
            >
              <Ionicons name="ellipsis-vertical" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
          <View style={styles.metaRow}>
            <View style={styles.platePill}>
              <Text style={styles.plateText}>{plate}</Text>
            </View>
            <Text style={styles.yearText}>{year}</Text>
          </View>
          <View style={styles.colorRow}>
            <View style={[styles.colorDot, { backgroundColor: dotColor }]} />
            <Text style={styles.colorName}>{colorName}</Text>
          </View>
        </View>
      </View>
      <Pressable
        style={({ pressed }) => [styles.detailsRow, pressed && { opacity: 0.85 }]}
        onPress={() => goDetails(vehicle)}
        accessibilityRole="button"
        accessibilityLabel={`Details for ${title}`}
      >
        <Text style={styles.detailsText}>Details</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    backgroundColor: colors.canvasElevated,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMain: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  menuBtn: {
    padding: spacing.xs,
    marginTop: -spacing.xs,
    marginRight: -spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  platePill: {
    backgroundColor: colors.canvasElevated,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  plateText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  yearText: {
    ...typography.cardBody,
    fontSize: 14,
    color: colors.textSecondary,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(15, 23, 42, 0.12)',
  },
  colorName: {
    ...typography.cardBody,
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 2,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderOnSurface,
  },
  detailsText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
});
