export const VEHICLE_STATUSES = ['active', 'available', 'maintenance', 'breakdown'] as const;
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];

export interface VehicleRecord {
  vehicleId: string;
  busNumber: string;
  registrationNumber: string;
  routeId?: string;
  driverUid?: string;
  inchargeUid?: string;
  totalSeats: number;
  studentSeats: number;
  facultySeats: number;
  status: VehicleStatus;
  readinessConfirmed: boolean;
  lastServiceDate?: string;
  nextServiceKm?: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface CreateVehicleInput {
  busNumber: string;
  registrationNumber: string;
  routeId?: string;
  totalSeats: number;
  studentSeats: number;
  facultySeats: number;
  status?: VehicleStatus;
  readinessConfirmed?: boolean;
  lastServiceDate?: string;
  nextServiceKm?: number;
}

export interface UpdateVehicleInput {
  busNumber?: string;
  registrationNumber?: string;
  routeId?: string;
  driverUid?: string;
  inchargeUid?: string;
  totalSeats?: number;
  studentSeats?: number;
  facultySeats?: number;
  status?: VehicleStatus;
  readinessConfirmed?: boolean;
  lastServiceDate?: string;
  nextServiceKm?: number;
}

export type ImportEntityType = 'users' | 'vehicles';

export interface ImportValidationIssue {
  rowIndex: number;
  identifier: string;
  message: string;
}

export interface ImportPreviewResult {
  entityType: ImportEntityType;
  totalRows: number;
  validCount: number;
  duplicateIds: string[];
  errors: ImportValidationIssue[];
  previewRows: Record<string, unknown>[];
  canCommit: boolean;
}

export interface ImportCommitResult {
  entityType: ImportEntityType;
  createdCount: number;
  skippedCount: number;
  createdIds: string[];
}
