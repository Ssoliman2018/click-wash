import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../theme';

function Bar({ style }: { style?: object }) {
  return <View style={[styles.bar, style]} />;
}

export function HomeScreenSkeleton() {
  return (
    <View style={styles.root} accessibilityLabel="Loading home">
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Bar style={{ width: '72%', height: 22 }} />
          <Bar style={{ width: '48%', height: 14, marginTop: spacing.sm }} />
        </View>
        <View style={styles.bellSkel} />
      </View>
      <View style={styles.heroSkel} />
      <View style={styles.shortcutsRow}>
        <View style={styles.shortcutSkel} />
        <View style={styles.shortcutSkel} />
        <View style={styles.shortcutSkel} />
        <View style={styles.shortcutSkel} />
      </View>
      <Bar style={{ width: '42%', height: 18, marginBottom: spacing.md }} />
      <View style={styles.recentSkel} />
      <View style={[styles.recentSkel, { marginTop: spacing.md }]} />
      <View style={styles.promoSkel} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  bar: {
    borderRadius: radius.sm,
    backgroundColor: colors.canvasElevated,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerLeft: {
    flex: 1,
    paddingRight: spacing.md,
  },
  bellSkel: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.canvasElevated,
  },
  heroSkel: {
    height: 220,
    borderRadius: radius.xl,
    backgroundColor: colors.canvasElevated,
    marginBottom: spacing.lg,
  },
  shortcutsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.xs,
  },
  shortcutSkel: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.canvasElevated,
  },
  recentSkel: {
    height: 88,
    borderRadius: radius.lg,
    backgroundColor: colors.canvasElevated,
  },
  promoSkel: {
    height: 100,
    borderRadius: radius.lg,
    backgroundColor: colors.canvasElevated,
    marginTop: spacing.xl,
  },
});
