import { useGarageStore } from '../store/garage.store';

/**
 * Garage / vehicles UI facade — swap store internals for Supabase-backed services later.
 */
export function useGarageVehicles() {
  const vehicles = useGarageStore((s) => s.vehicles);
  const addVehicle = useGarageStore((s) => s.addVehicle);
  const updateVehicle = useGarageStore((s) => s.updateVehicle);
  const deleteVehicle = useGarageStore((s) => s.deleteVehicle);
  const setDefaultVehicle = useGarageStore((s) => s.setDefaultVehicle);
  const getVehicleById = useGarageStore((s) => s.getVehicleById);

  return {
    vehicles,
    isEmpty: vehicles.length === 0,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    setDefaultVehicle,
    getVehicleById,
  };
}
