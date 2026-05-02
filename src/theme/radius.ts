/**
 * Corner radii — softer cards, rounded inputs.
 */
export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export type RadiusName = keyof typeof radius;
