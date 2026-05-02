import { colors } from '../theme';
import type { RequestStatus } from '../types';

export type HomeRequestStatusPresentation = {
  label: string;
  fg: string;
  bg: string;
};

/** Labels and pill colors for home “recent requests” previews. */
export const HOME_REQUEST_STATUS_PRESENTATION: Record<
  RequestStatus,
  HomeRequestStatusPresentation
> = {
  draft: { label: 'Draft', fg: colors.textMuted, bg: colors.surfaceMuted },
  pending: { label: 'Pending', fg: colors.textPrimary, bg: colors.surfaceMuted },
  confirmed: { label: 'Confirmed', fg: colors.successOnMuted, bg: colors.successMuted },
  in_progress: { label: 'In progress', fg: colors.primaryPressed, bg: colors.primaryMuted12 },
  completed: { label: 'Done', fg: colors.textMuted, bg: colors.surfaceMuted },
  cancelled: { label: 'Cancelled', fg: colors.danger, bg: colors.dangerMuted12 },
};
