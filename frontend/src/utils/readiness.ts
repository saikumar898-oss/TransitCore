import type {
  DemoInspectionItem,
  DemoMaintenanceRecord,
  DemoVehicle,
} from '../types/domain';

export interface VehicleReadinessResult {
  ready: boolean;
  reason?: string;
}

/**
 * Single source of truth for vehicle dispatch safety gating across
 * Driver, Admin, and Recovery views.
 */
export function evaluateVehicleReadiness(
  vehicle: DemoVehicle,
  bus07Inspection: DemoInspectionItem[],
  maintenanceRecords: DemoMaintenanceRecord[],
  enforcePreTripInspectionGate = true
): VehicleReadinessResult {
  const hasCriticalMaintenance = maintenanceRecords.some(
    (m) => m.vehicleId === vehicle.id && m.severity === 'critical' && m.status !== 'resolved'
  );
  if (hasCriticalMaintenance) {
    return { ready: false, reason: 'Unresolved critical maintenance record.' };
  }

  if (vehicle.id === 'veh-07') {
    if (enforcePreTripInspectionGate) {
      const hasBlockingCheck = bus07Inspection.some(
        (item) => item.mandatory && (item.status === 'pending' || item.status === 'critical')
      );
      if (hasBlockingCheck) {
        return { ready: false, reason: 'Mandatory pre-trip inspection item pending or critical.' };
      }
    }
    return { ready: true };
  }

  if (!vehicle.readinessConfirmed) {
    return { ready: false, reason: 'Vehicle dispatch readiness is not confirmed.' };
  }

  return { ready: true };
}
