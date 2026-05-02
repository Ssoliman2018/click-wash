/**
 * Type scale — pair with `colors` in StyleSheets.
 */
export const typography = {
  screenTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
  },
  screenSubtitle: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  cardBody: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 21,
  },
  placeholderTitle: {
    fontSize: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.25,
  },
  placeholderCaption: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.15,
  },
  authFieldLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
  authButton: {
    fontSize: 16,
    fontWeight: '600' as const,
    letterSpacing: 0.2,
  },
  authInput: {
    fontSize: 17,
    fontWeight: '400' as const,
    letterSpacing: 0.15,
  },
} as const;
