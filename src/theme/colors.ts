/**
 * Click Wash — light UI tokens (Visily-aligned).
 * Use semantic names in StyleSheets; avoid raw hex in screens.
 */
export const colors = {
  /** Page background — slightly cool off-white */
  canvas: '#FAFBFC',
  surface: '#FFFFFF',
  canvasElevated: '#F4F5F7',
  surfaceMuted: '#F3F4F6',
  mutedBackground: '#F3F4F6',
  inputBackground: '#FFFFFF',

  primary: '#3B82F6',
  primaryPressed: '#2563EB',
  accent: '#3B82F6',
  accentBright: '#DBEAFE',
  accentDark: '#2563EB',

  primaryMuted06: 'rgba(59, 130, 246, 0.06)',
  primaryMuted08: 'rgba(59, 130, 246, 0.08)',
  primaryMuted10: 'rgba(59, 130, 246, 0.1)',
  primaryMuted12: 'rgba(59, 130, 246, 0.12)',
  primaryMuted20: 'rgba(59, 130, 246, 0.2)',
  accentMuted08: 'rgba(59, 130, 246, 0.08)',
  accentMuted10: 'rgba(59, 130, 246, 0.1)',
  accentMuted12: 'rgba(59, 130, 246, 0.12)',
  accentMuted20: 'rgba(59, 130, 246, 0.2)',

  /** Headings — near-black */
  text: '#030712',
  textPrimary: '#030712',
  /** Body / supporting */
  textMuted: '#6B7280',
  textSecondary: '#6B7280',
  textOnCanvas: '#030712',
  textMutedOnCanvas: '#6B7280',
  /** Placeholders */
  textPlaceholder: '#9CA3AF',
  textOnPrimary: '#FFFFFF',

  /** Lighter hairlines on light UI */
  border: '#E8EBF0',
  borderOnSurface: '#EDEFF3',

  danger: '#EF4444',
  dangerMuted10: 'rgba(239, 68, 68, 0.1)',
  dangerMuted12: 'rgba(239, 68, 68, 0.12)',

  success: '#10B981',
  successMuted: 'rgba(16, 185, 129, 0.15)',
  successOnMuted: '#047857',

  shadow: '#0f172a',
  overlay: 'rgba(15, 23, 42, 0.45)',
} as const;

export type ColorName = keyof typeof colors;
