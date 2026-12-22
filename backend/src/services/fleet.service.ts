import type {
  CreateVehicleInput,
  UpdateVehicleInput,
  VehicleRecord,
  VehicleStatus,
} from '../models/fleet.model';
import type { UserRole } from '../models/user.model';
import {
  FirestoreAuditRepository,
  type IAuditRepository,
} from '../repositories/audit.repository';
import {
  FirestoreVehicleRepository,
  type IVehicleRepository,
} from '../repositories/fleet.repository';
import { HttpError } from '../utils/appError';

function validateSeatAllocation(totalSeats: number, studentSeats: number, facultySeats: number): void {
  if (totalSeats <= 0 || studentSeats < 0 || facultySeats < 0) {
    throw new HttpError(400, 'INVALID_SEAT_CAPACITY', 'Seat capacities must be non-negative.');
  }
  if (studentSeats + facultySeats > totalSeats) {
    throw new HttpError(
      400,
      'SEAT_ALLOCATION_EXCEEDS_TOTAL',
      `Student seats (${studentSeats}) + Faculty seats (${facultySeats}) cannot exceed total seats (${totalSeats}).`
    );
  }
}

export class FleetService {
  private readonly vehicleRepo: IVehicleRepository;
  private readonly auditRepo: IAuditRepository;

  constructor(
    vehicleRepo: IVehicleRepository = new FirestoreVehicleRepository(),
    auditRepo: IAuditRepository = new FirestoreAuditRepository()
  ) {
    this.vehicleRepo = vehicleRepo;
    this.auditRepo = auditRepo;
  }

  async listVehicles(status?: VehicleStatus): Promise<VehicleRecord[]> {
    return this.vehicleRepo.listVehicles(status);
  }

  async getVehicleById(vehicleId: string): Promise<VehicleRecord> {
    const vehicle = await this.vehicleRepo.findById(vehicleId);
    if (!vehicle) {
      throw new HttpError(404, 'VEHICLE_NOT_FOUND', 'Vehicle not found.');
    }
    return vehicle;
  }

  async createVehicle(
    input: CreateVehicleInput,
    actor: { uid: string; role: UserRole }
  ): Promise<VehicleRecord> {
    validateSeatAllocation(input.totalSeats, input.studentSeats, input.facultySeats);

    const registrationNumber = input.registrationNumber.trim().toUpperCase();
    const busNumber = input.busNumber.trim();
    const vehicleId = busNumber.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    const now = new Date().toISOString();
    const record: VehicleRecord = {
      vehicleId: vehicleId || `veh-${Date.now()}`,
      busNumber,
      registrationNumber,
      ...(input.routeId ? { routeId: input.routeId.trim() } : {}),
      totalSeats: input.totalSeats,
      studentSeats: input.studentSeats,
      facultySeats: input.facultySeats,
      status: input.status ?? 'available',
      readinessConfirmed: input.readinessConfirmed ?? true,
      ...(input.lastServiceDate ? { lastServiceDate: input.lastServiceDate.trim() } : {}),
      ...(input.nextServiceKm !== undefined ? { nextServiceKm: input.nextServiceKm } : {}),
      createdAt: now,
      updatedAt: now,
      createdBy: actor.uid,
    };

    const created = await this.vehicleRepo.createVehicle(record);

    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'VEHICLE_CREATED',
      resourceType: 'vehicle',
      resourceId: created.vehicleId,
      metadata: {
        busNumber: created.busNumber,
        registrationNumber: created.registrationNumber,
        totalSeats: created.totalSeats,
      },
      timestamp: now,
    });

    return created;
  }

  async updateVehicle(
    vehicleId: string,
    input: UpdateVehicleInput,
    actor: { uid: string; role: UserRole }
  ): Promise<VehicleRecord> {
    const current = await this.getVehicleById(vehicleId);

    const totalSeats = input.totalSeats ?? current.totalSeats;
    const studentSeats = input.studentSeats ?? current.studentSeats;
    const facultySeats = input.facultySeats ?? current.facultySeats;
    validateSeatAllocation(totalSeats, studentSeats, facultySeats);

    const now = new Date().toISOString();
    const updates: Partial<VehicleRecord> = {
      ...(input.busNumber ? { busNumber: input.busNumber.trim() } : {}),
      ...(input.registrationNumber
        ? { registrationNumber: input.registrationNumber.trim().toUpperCase() }
        : {}),
      ...(input.routeId !== undefined ? { routeId: input.routeId.trim() } : {}),
      ...(input.driverUid !== undefined ? { driverUid: input.driverUid.trim() } : {}),
      ...(input.inchargeUid !== undefined ? { inchargeUid: input.inchargeUid.trim() } : {}),
      totalSeats,
      studentSeats,
      facultySeats,
      ...(input.status ? { status: input.status } : {}),
      ...(input.readinessConfirmed !== undefined
        ? { readinessConfirmed: input.readinessConfirmed }
        : {}),
      ...(input.lastServiceDate !== undefined
        ? { lastServiceDate: input.lastServiceDate.trim() }
        : {}),
      ...(input.nextServiceKm !== undefined ? { nextServiceKm: input.nextServiceKm } : {}),
      updatedAt: now,
    };

    const updated = await this.vehicleRepo.updateVehicle(vehicleId, updates);

    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'VEHICLE_UPDATED',
      resourceType: 'vehicle',
      resourceId: vehicleId,
      metadata: { updatedFields: Object.keys(input), status: updated.status },
      timestamp: now,
    });

    return updated;
  }
}
