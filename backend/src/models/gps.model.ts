export type DualGpsVerificationStatus =
  | 'DUAL_VERIFIED'
  | 'DRIVER_ONLY'
  | 'INCHARGE_ONLY'
  | 'GPS_MISMATCH'
  | 'STALE_LOCATION'
  | 'OFFLINE'
  | 'TRACKING_STOPPED';

export type GpsSourceRole = 'driver' | 'incharge';

export interface GpsPingInput {
  vehicleId: string;
  tripId: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh?: number | null;
  headingDeg?: number | null;
  capturedAt: string;
  idempotencyKey?: string;
}

export interface GpsStreamSample {
  uid: string;
  role: GpsSourceRole;
  vehicleId: string;
  tripId: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh: number | null;
  headingDeg: number | null;
  capturedAt: string;
  serverReceivedAt: string;
  stopped?: boolean;
}

export interface CanonicalCoordinate {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh: number | null;
  headingDeg: number | null;
  capturedAt: string;
  source: GpsSourceRole;
}

export interface CanonicalBusLocation {
  vehicleId: string;
  tripId: string;
  status: DualGpsVerificationStatus;
  canonicalLocation: CanonicalCoordinate | null;
  driverStream: GpsStreamSample | null;
  inchargeStream: GpsStreamSample | null;
  haversineDistanceMeters: number | null;
  thresholdMeters: number;
  routeProgressPct: number | null;
  nextStopName: string | null;
  etaMinutes: number | null;
  etaStatus: 'available' | 'insufficient_data';
  deviationAlert: boolean;
  deviationMeters: number | null;
  geofenceArrived: boolean;
  updatedAt: string;
}

export interface TripLocationHistoryEntry {
  historyId: string;
  tripId: string;
  vehicleId: string;
  sourceRole: GpsSourceRole;
  uid: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh: number | null;
  headingDeg: number | null;
  capturedAt: string;
  serverReceivedAt: string;
  idempotencyKey?: string;
}
