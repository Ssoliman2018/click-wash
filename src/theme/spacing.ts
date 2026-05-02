/**
 * 4px grid + a few rhythm tokens for cards and sections.
 */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  /** Card interior padding (Visily-style air) */
  card: 20,
} as const;

export type SpacingName = keyof typeof spacing;
