import { Platform, type ViewStyle } from 'react-native';

/** Minimal elevation — Visily-style soft lift */
export const shadows = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.035,
      shadowRadius: 10,
    },
    android: { elevation: 1 },
    default: {},
  }),
  tabBar: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: -1 },
      shadowOpacity: 0.028,
      shadowRadius: 8,
    },
    android: { elevation: 2 },
    default: {},
  }),
} as const;
