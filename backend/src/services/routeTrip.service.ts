import type {
  AssignmentRecord,
  CreateAssignmentInput,
  CreateRouteInput,
  CreateTripInput,
  RouteRecord,
  TripRecord,
  UpdateRouteInput,
} from '../models/routeTrip.model';
import type { InstitutionalUserRecord, UserRole } from '../models/user.model';
import {
  FirestoreAuditRepository,
  type IAuditRepository,
} from '../repositories/audit.repository';
import {
  type AssignmentRepository,
  FirestoreAssignmentRepository,
  FirestoreRouteRepository,
  FirestoreTripRepository,
  type RouteRepository,
  type TripRepository,
} from '../repositories/routeTrip.repository';
import { HttpError } from '../utils/appError';

export class RouteTripService {
  constructor(
    private readonly routeRepo: RouteRepository = new FirestoreRouteRepository(),
    private readonly assignmentRepo: AssignmentRepository = new FirestoreAssignmentRepository(),
    private readonly tripRepo: TripRepository = new FirestoreTripRepository(),
    private readonly auditRepo: IAuditRepository = new FirestoreAuditRepository()
  ) {}

  async listRoutes(): Promise<RouteRecord[]> {
    return this.routeRepo.listAll();
  }

  async createRoute(input: CreateRouteInput, actor: InstitutionalUserRecord): Promise<RouteRecord> {
    const existing = await this.routeRepo.findByCode(input.code);
    if (existing) {
      throw new HttpError(409, 'ROUTE_CODE_EXISTS', `Route ${input.code} already exists.`);
    }
    const created = await this.routeRepo.create(input);
    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'CREATE_ROUTE',
      resourceType: 'route',
      resourceId: created.routeId,
      metadata: { code: created.code, name: created.name },
      timestamp: new Date().toISOString(),
    });
    return created;
  }

  async updateRoute(
    routeId: string,
    updates: UpdateRouteInput,
    actor: InstitutionalUserRecord
  ): Promise<RouteRecord> {
    const updated = await this.routeRepo.update(routeId, updates);
    if (!updated) {
      throw new HttpError(404, 'ROUTE_NOT_FOUND', 'Route not found.');
    }
    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'UPDATE_ROUTE',
      resourceType: 'route',
      resourceId: routeId,
      metadata: { fields: Object.keys(updates) },
      timestamp: new Date().toISOString(),
    });
    return updated;
  }

  async listAssignments(actor: InstitutionalUserRecord): Promise<AssignmentRecord[]> {
    const all = await this.assignmentRepo.listAll();
    if (actor.role === 'admin') return all;
    if (actor.role === 'driver') return all.filter((a) => a.driverUid === actor.uid);
    if (actor.role === 'incharge') return all.filter((a) => a.inchargeUid === actor.uid);
    if (actor.assignedVehicleId) return all.filter((a) => a.vehicleId === actor.assignedVehicleId);
    return [];
  }

  async createAssignment(
    input: CreateAssignmentInput,
    actor: InstitutionalUserRecord
  ): Promise<AssignmentRecord> {
    const route = await this.routeRepo.findById(input.routeId);
    if (!route) {
      throw new HttpError(404, 'ROUTE_NOT_FOUND', 'Assigned route does not exist.');
    }
    const created = await this.assignmentRepo.create(input);
    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'CREATE_ASSIGNMENT',
      resourceType: 'assignment',
      resourceId: created.assignmentId,
      metadata: {
        vehicleId: created.vehicleId,
        routeId: created.routeId,
        driverUid: created.driverUid,
        inchargeUid: created.inchargeUid,
        shift: created.shift,
      },
      timestamp: new Date().toISOString(),
    });
    return created;
  }

  async listTrips(actor: InstitutionalUserRecord): Promise<TripRecord[]> {
    const all = await this.tripRepo.listAll();
    if (actor.role === 'admin') return all;
    if (actor.role === 'driver') return all.filter((t) => t.driverUid === actor.uid);
    if (actor.role === 'incharge') return all.filter((t) => t.inchargeUid === actor.uid);
    if (actor.assignedVehicleId) return all.filter((t) => t.vehicleId === actor.assignedVehicleId);
    return [];
  }

  async scheduleTrip(input: CreateTripInput, actor: InstitutionalUserRecord): Promise<TripRecord> {
    const assignment = await this.assignmentRepo.findById(input.assignmentId);
    if (!assignment) {
      throw new HttpError(404, 'ASSIGNMENT_NOT_FOUND', 'Assignment not found.');
    }
    const created = await this.tripRepo.create({
      ...input,
      vehicleId: assignment.vehicleId,
      routeId: assignment.routeId,
      driverUid: assignment.driverUid,
      inchargeUid: assignment.inchargeUid,
      shift: assignment.shift,
    });
    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'SCHEDULE_TRIP',
      resourceType: 'trip',
      resourceId: created.tripId,
      metadata: { vehicleId: created.vehicleId, serviceDate: created.serviceDate, shift: created.shift },
      timestamp: new Date().toISOString(),
    });
    return created;
  }

  private assertTripOperator(trip: TripRecord, actor: InstitutionalUserRecord): void {
    const allowedRoles: UserRole[] = ['admin', 'driver', 'incharge'];
    if (!allowedRoles.includes(actor.role)) {
      throw new HttpError(403, 'FORBIDDEN_ROLE', 'Only assigned staff or administrators may manage trips.');
    }
    if (actor.role === 'driver' && trip.driverUid !== actor.uid) {
      throw new HttpError(403, 'FORBIDDEN_TRIP_SCOPE', 'You are not assigned as driver for this trip.');
    }
    if (actor.role === 'incharge' && trip.inchargeUid !== actor.uid) {
      throw new HttpError(403, 'FORBIDDEN_TRIP_SCOPE', 'You are not assigned as incharge for this trip.');
    }
  }

  async startTrip(
    tripId: string,
    readinessConfirmed: boolean | undefined,
    actor: InstitutionalUserRecord
  ): Promise<TripRecord> {
    const trip = await this.tripRepo.findById(tripId);
    if (!trip) {
      throw new HttpError(404, 'TRIP_NOT_FOUND', 'Trip not found.');
    }
    this.assertTripOperator(trip, actor);
    if (trip.status !== 'scheduled') {
      throw new HttpError(409, 'INVALID_TRIP_STATE', `Cannot start a trip in status "${trip.status}".`);
    }
    const effectiveReadiness = readinessConfirmed ?? trip.readinessConfirmed;
    if (!effectiveReadiness) {
      throw new HttpError(
        400,
        'SAFETY_INSPECTION_REQUIRED',
        'Pre-trip safety inspection readiness must be confirmed before starting this trip.'
      );
    }
    const updated = await this.tripRepo.update(tripId, {
      status: 'in_progress',
      readinessConfirmed: true,
      startedAt: new Date().toISOString(),
    });
    if (!updated) {
      throw new HttpError(404, 'TRIP_NOT_FOUND', 'Trip not found.');
    }
    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'START_TRIP',
      resourceType: 'trip',
      resourceId: tripId,
      metadata: { vehicleId: updated.vehicleId, startedAt: updated.startedAt },
      timestamp: new Date().toISOString(),
    });
    return updated;
  }

  async endTrip(tripId: string, actor: InstitutionalUserRecord): Promise<TripRecord> {
    const trip = await this.tripRepo.findById(tripId);
    if (!trip) {
      throw new HttpError(404, 'TRIP_NOT_FOUND', 'Trip not found.');
    }
    this.assertTripOperator(trip, actor);
    if (trip.status !== 'in_progress') {
      throw new HttpError(409, 'INVALID_TRIP_STATE', `Cannot end a trip in status "${trip.status}".`);
    }
    const updated = await this.tripRepo.update(tripId, {
      status: 'completed',
      endedAt: new Date().toISOString(),
    });
    if (!updated) {
      throw new HttpError(404, 'TRIP_NOT_FOUND', 'Trip not found.');
    }
    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'END_TRIP',
      resourceType: 'trip',
      resourceId: tripId,
      metadata: { vehicleId: updated.vehicleId, endedAt: updated.endedAt },
      timestamp: new Date().toISOString(),
    });
    return updated;
  }

  async updateTripProgress(
    tripId: string,
    currentStopOrder: number,
    delayMinutes: number,
    actor: InstitutionalUserRecord
  ): Promise<TripRecord> {
    const trip = await this.tripRepo.findById(tripId);
    if (!trip) {
      throw new HttpError(404, 'TRIP_NOT_FOUND', 'Trip not found.');
    }
    this.assertTripOperator(trip, actor);
    const updated = await this.tripRepo.update(tripId, {
      currentStopOrder,
      delayMinutes,
    });
    if (!updated) {
      throw new HttpError(404, 'TRIP_NOT_FOUND', 'Trip not found.');
    }
    return updated;
  }
}
