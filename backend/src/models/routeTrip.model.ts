export interface RouteStop {
  id: string;
  name: string;
  order: number;
  distanceKmFromStart: number;
  scheduledArrivalOffsetMin: number;
  lat: number;
  lng: number;
}

export interface RouteRecord {
  routeId: string;
  code: string;
  name: string;
  corridor: string;
  origin: string;
  destination: string;
  distanceKm: number;
  estimatedDurationMin: number;
  stops: RouteStop[];
  /** Imported and approved by transport administration; never inferred from stops. */
  verifiedGeometry?: {
    approvedBy: string;
    approvedAt: string;
    source: string;
    coordinates: Array<{ lat: number; lng: number }>;
  };
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface CreateRouteInput {
  code: string;
  name: string;
  corridor: string;
  origin: string;
  destination: string;
  distanceKm: number;
  estimatedDurationMin: number;
  stops: RouteStop[];
}

export interface UpdateRouteInput {
  name?: string;
  corridor?: string;
  origin?: string;
  destination?: string;
  distanceKm?: number;
  estimatedDurationMin?: number;
  stops?: RouteStop[];
  status?: 'active' | 'inactive';
}

export type TripShift = 'morning' | 'evening';

export interface AssignmentRecord {
  assignmentId: string;
  vehicleId: string;
  routeId: string;
  driverUid: string;
  inchargeUid: string;
  effectiveDate: string;
  shift: TripShift;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssignmentInput {
  vehicleId: string;
  routeId: string;
  driverUid: string;
  inchargeUid: string;
  effectiveDate: string;
  shift: TripShift;
}

export type TripStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export interface TripRecord {
  tripId: string;
  assignmentId: string;
  vehicleId: string;
  routeId: string;
  driverUid: string;
  inchargeUid: string;
  shift: TripShift;
  serviceDate: string;
  status: TripStatus;
  readinessConfirmed: boolean;
  currentStopOrder: number;
  delayMinutes: number;
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripInput {
  assignmentId: string;
  serviceDate: string;
  readinessConfirmed?: boolean;
}
