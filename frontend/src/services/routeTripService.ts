import { DEMO_ROUTES, DEMO_VEHICLES } from '../data/demoData';
import { apiClient, isMockApiEnabled } from './apiClient';
import { API_ENDPOINTS } from './endpoints';

export interface RouteStopDTO {
  id: string;
  name: string;
  order: number;
  distanceKmFromStart: number;
  scheduledArrivalOffsetMin: number;
  lat: number;
  lng: number;
}

export interface RouteDTO {
  routeId: string;
  code: string;
  name: string;
  corridor: string;
  origin: string;
  destination: string;
  distanceKm: number;
  estimatedDurationMin: number;
  stops: RouteStopDTO[];
  status: 'active' | 'inactive';
}

export interface CreateRoutePayload {
  code: string;
  name: string;
  corridor: string;
  origin: string;
  destination: string;
  distanceKm: number;
  estimatedDurationMin: number;
  stops: RouteStopDTO[];
}

export interface AssignmentDTO {
  assignmentId: string;
  vehicleId: string;
  routeId: string;
  driverUid: string;
  inchargeUid: string;
  effectiveDate: string;
  shift: 'morning' | 'evening';
  status: 'active' | 'inactive';
}

export interface CreateAssignmentPayload {
  vehicleId: string;
  routeId: string;
  driverUid: string;
  inchargeUid: string;
  effectiveDate: string;
  shift: 'morning' | 'evening';
}

export interface TripDTO {
  tripId: string;
  assignmentId: string;
  vehicleId: string;
  routeId: string;
  driverUid: string;
  inchargeUid: string;
  shift: 'morning' | 'evening';
  serviceDate: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  readinessConfirmed: boolean;
  currentStopOrder: number;
  delayMinutes: number;
  startedAt?: string;
  endedAt?: string;
}

function mapDemoRoutes(): RouteDTO[] {
  return DEMO_ROUTES.map((r) => ({
    routeId: r.id,
    code: r.code,
    name: r.name,
    corridor: `${r.origin} — ${r.destination}`,
    origin: r.origin,
    destination: r.destination,
    distanceKm: r.distanceKm,
    estimatedDurationMin: Math.max(20, Math.round(r.distanceKm * 2)),
    stops: r.stops.map((s, idx) => ({
      id: s.id,
      name: s.name,
      order: idx + 1,
      distanceKmFromStart: Math.round((r.distanceKm / Math.max(1, r.stops.length - 1)) * idx),
      scheduledArrivalOffsetMin: idx * 8,
      lat: 18.56,
      lng: 84.2,
    })),
    status: 'active',
  }));
}

function mapDemoTrips(): TripDTO[] {
  const today = new Date().toISOString().slice(0, 10);
  return DEMO_VEHICLES.filter((v) => v.routeId).map((v, idx) => ({
    tripId: `trip-${v.id}-am`,
    assignmentId: `asgn-${v.id}`,
    vehicleId: v.id,
    routeId: v.routeId,
    driverUid: v.driverUid,
    inchargeUid: v.inchargeUid,
    shift: 'morning',
    serviceDate: today,
    status: idx === 0 ? 'in_progress' : 'scheduled',
    readinessConfirmed: v.readinessConfirmed,
    currentStopOrder: idx === 0 ? 2 : 1,
    delayMinutes: 0,
  }));
}

function mapDemoAssignments(): AssignmentDTO[] {
  return DEMO_VEHICLES.filter((v) => v.routeId).map((v) => ({
    assignmentId: `asgn-${v.id}`,
    vehicleId: v.id,
    routeId: v.routeId,
    driverUid: 'drv-01',
    inchargeUid: 'inc-01',
    effectiveDate: new Date().toISOString().slice(0, 10),
    shift: 'morning',
    status: 'active',
  }));
}

export const routeTripService = {
  async listRoutes(): Promise<RouteDTO[]> {
    if (isMockApiEnabled()) return mapDemoRoutes();
    const res = await apiClient.get<{ status: string; data: { routes: RouteDTO[] } }>(
      API_ENDPOINTS.routes.list
    );
    return res.data.routes;
  },

  async createRoute(payload: CreateRoutePayload): Promise<RouteDTO> {
    if (isMockApiEnabled()) {
      return { routeId: `route-${Date.now()}`, ...payload, status: 'active' };
    }
    const res = await apiClient.post<{ status: string; data: { route: RouteDTO } }>(
      API_ENDPOINTS.routes.list,
      payload
    );
    return res.data.route;
  },

  async listAssignments(): Promise<AssignmentDTO[]> {
    if (isMockApiEnabled()) return mapDemoAssignments();
    const res = await apiClient.get<{ status: string; data: { assignments: AssignmentDTO[] } }>(
      API_ENDPOINTS.assignments.list
    );
    return res.data.assignments;
  },

  async createAssignment(payload: CreateAssignmentPayload): Promise<AssignmentDTO> {
    if (isMockApiEnabled()) {
      return { assignmentId: `asgn-${Date.now()}`, ...payload, status: 'active' };
    }
    const res = await apiClient.post<{ status: string; data: { assignment: AssignmentDTO } }>(
      API_ENDPOINTS.assignments.list,
      payload
    );
    return res.data.assignment;
  },

  async listTrips(): Promise<TripDTO[]> {
    if (isMockApiEnabled()) return mapDemoTrips();
    const res = await apiClient.get<{ status: string; data: { trips: TripDTO[] } }>(
      API_ENDPOINTS.trips.list
    );
    return res.data.trips;
  },

  async scheduleTrip(assignmentId: string, serviceDate: string, readinessConfirmed = false): Promise<TripDTO> {
    if (isMockApiEnabled()) {
      return {
        tripId: `trip-${Date.now()}`,
        assignmentId,
        vehicleId: 'bus-07',
        routeId: 'route-01',
        driverUid: 'drv-01',
        inchargeUid: 'inc-01',
        shift: 'morning',
        serviceDate,
        status: 'scheduled',
        readinessConfirmed,
        currentStopOrder: 1,
        delayMinutes: 0,
      };
    }
    const res = await apiClient.post<{ status: string; data: { trip: TripDTO } }>(
      API_ENDPOINTS.trips.list,
      { assignmentId, serviceDate, readinessConfirmed }
    );
    return res.data.trip;
  },

  async startTrip(tripId: string, readinessConfirmed: boolean): Promise<TripDTO> {
    if (isMockApiEnabled()) {
      return {
        ...mapDemoTrips()[0],
        tripId,
        status: 'in_progress',
        readinessConfirmed,
        startedAt: new Date().toISOString(),
      };
    }
    const res = await apiClient.post<{ status: string; data: { trip: TripDTO } }>(
      API_ENDPOINTS.trips.start(tripId),
      { readinessConfirmed }
    );
    return res.data.trip;
  },

  async endTrip(tripId: string): Promise<TripDTO> {
    if (isMockApiEnabled()) {
      return {
        ...mapDemoTrips()[0],
        tripId,
        status: 'completed',
        endedAt: new Date().toISOString(),
      };
    }
    const res = await apiClient.post<{ status: string; data: { trip: TripDTO } }>(
      API_ENDPOINTS.trips.end(tripId)
    );
    return res.data.trip;
  },
};
