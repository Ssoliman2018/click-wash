import { useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';

import { getUpcomingScheduleDays, TIME_SLOT_LABELS } from '../data/requestSchedule';
import { useGarageVehicles } from './useGarageVehicles';
import { useWashRequests } from './useWashRequests';

export function useRequestCreateScreen() {
  const { vehicles, isEmpty } = useGarageVehicles();
  const { draft, setDraftVehicle, setDraftSchedule } = useWashRequests();
  const days = useMemo(() => getUpcomingScheduleDays(7), []);

  const canContinue = Boolean(
    draft.vehicleId && draft.scheduledDate && draft.timeSlotLabel,
  );

  const onContinue = useCallback(() => {
    if (!canContinue) {
      Alert.alert('Almost there', 'Select a vehicle, date, and time slot to continue.');
      return;
    }
    router.push('/request/extra-services');
  }, [canContinue]);

  return {
    vehicles,
    isEmpty,
    draft,
    setDraftVehicle,
    setDraftSchedule,
    days,
    timeSlotLabels: TIME_SLOT_LABELS,
    canContinue,
    onContinue,
  };
}
