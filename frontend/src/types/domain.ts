import type { UserRole } from './auth';

export type VehicleStatus = 'active' | 'available' | 'maintenance' | 'breakdown';
export type TripStatus = 'scheduled' | 'in_progress' | 'delayed' | 'completed';
export type GPSTrackingState =
  | 'dual_consistent'
  | 'single_source'
  | 'location_mismatch'
  | 'offline';

export interface DemoUser {
  uid: string;
  role: UserRole;
  identifier: string;
  displayName: string;
  department?: string;
  phone: string;
  status: 'active' | 'inactive';
  assignedVehicleId?: string;
}

export interface DemoStop {
  id: string;
  name: string;
  scheduledTime: string;
  estimatedTime: string;
  status: 'completed' | 'next' | 'upcoming';
}

export interface DemoRoute {
  id: string;
  code: string;
  name: string;
  origin: string;
  destination: string;
  distanceKm: number;
  stops: DemoStop[];
}

export interface DemoVehicle {
  id: string;
  busNumber: string;
  registrationNumber: string;
  routeId: string;
  driverUid: string;
  inchargeUid: string;
  totalSeats: number;
  studentSeats: number;
  facultySeats: number;
  status: VehicleStatus;
  readinessConfirmed: boolean;
  lastServiceDate: string;
  nextServiceKm: number;
}

export interface DemoPassenger {
  id: string;
  name: string;
  passengerType: 'student' | 'faculty';
  institutionalId: string;
  qrCodeToken: string;
  assignedVehicleId: string;
  assignedRouteId: string;
  stopName: string;
  department: string;
}

export interface DemoGPSStream {
  source: 'driver' | 'incharge';
  userId: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh: number;
  timestamp: string;
  isFresh: boolean;
  connectivity: 'online' | 'offline';
}

export interface DemoVehicleGPS {
  vehicleId: string;
  tripId: string;
  state: GPSTrackingState;
  lastKnownLocationLabel: string;
  lastKnownTimestamp: string;
  driverStream: DemoGPSStream;
  inchargeStream: DemoGPSStream;
}

export interface DemoTrip {
  id: string;
  vehicleId: string;
  routeId: string;
  shift: 'Morning' | 'Evening';
  scheduledDeparture: string;
  scheduledArrival: string;
  estimatedArrival: string;
  status: TripStatus;
  delayMinutes: number;
  occupiedStudentSeats: number;
  occupiedFacultySeats: number;
}

export interface DemoAttendanceRecord {
  id: string;
  tripId: string;
  vehicleId: string;
  passengerId: string;
  passengerName: string;
  passengerType: 'student' | 'faculty';
  method: 'qr_scan' | 'qr_preview' | 'manual';
  reason?: string;
  boardedAt: string;
  syncStatus: 'synced' | 'pending_offline';
}

export interface DemoInspectionItem {
  id: string;
  label: string;
  category: 'Engine' | 'Brakes' | 'Tyres' | 'Fuel' | 'Lights' | 'Battery';
  status: 'pass' | 'attention' | 'critical' | 'pending';
  mandatory: boolean;
}

export interface DemoMaintenanceRecord {
  id: string;
  vehicleId: string;
  title: string;
  severity: 'low' | 'moderate' | 'critical';
  status: 'open' | 'scheduled' | 'resolved';
  reportedAt: string;
  reportedBy: string;
}

export interface DemoIncident {
  id: string;
  vehicleId: string;
  tripId: string;
  routeId: string;
  type: 'delay' | 'traffic' | 'technical' | 'breakdown' | 'emergency';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  reportedBy: string;
  reportedAt: string;
  status: 'open' | 'reviewing' | 'resolved';
}

export interface DemoNotification {
  id: string;
  targetRoles: UserRole[];
  title: string;
  message: string;
  category: 'trip' | 'delay' | 'attendance' | 'maintenance' | 'incident';
  timestamp: string;
  read: boolean;
}

export interface DemoFeedback {
  id: string;
  submittedBy: string;
  institutionalId: string;
  category: 'schedule' | 'vehicle' | 'staff' | 'route_stop';
  subject: string;
  message: string;
  status: 'submitted' | 'reviewed';
  submittedAt: string;
}

export interface DemoSystemSettings {
  gpsMismatchThresholdMeters: number;
  gpsStaleTimeoutSeconds: number;
  defaultStudentSeatRatio: number;
  enforcePreTripInspectionGate: boolean;
  allowManualAttendanceFallback: boolean;
}
