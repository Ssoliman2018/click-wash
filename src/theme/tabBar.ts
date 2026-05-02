import { colors } from './colors';
import { typography } from './typography';

/** White tab bar + stack headers */
export const tabBar = {
  background: colors.surface,
  border: colors.borderOnSurface,
  active: colors.primary,
  inactive: colors.textPlaceholder,
  headerBackground: colors.surface,
  headerTitle: colors.textPrimary,
  headerSubtitle: colors.textSecondary,
  labelSize: typography.tabLabel.fontSize,
  iconSize: 24,
} as const;
