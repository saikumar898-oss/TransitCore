import { DEMO_STAFF_DIRECTORY, DEMO_VEHICLES } from '../data/demoData';
import type { AuthUser, UserRole } from '../types/auth';
import { apiClient, isMockApiEnabled } from './apiClient';
import { API_ENDPOINTS } from './endpoints';

export interface AdminUserDTO {
  uid: string;
  institutionalId: string;
  authEmail: string;
  displayName: string;
  role: UserRole;
  status: 'active' | 'inactive';
  passengerCategory?: 'student' | 'faculty';
  department?: string;
  phone?: string;
  assignedVehicleId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAdminUserPayload {
  institutionalId: string;
  password: string;
  displayName: string;
  role: UserRole;
  passengerCategory?: 'student' | 'faculty';
  department?: string;
  phone?: string;
  assignedVehicleId?: string;
}

export interface FleetVehicleDTO {
  vehicleId: string;
  busNumber: string;
  registrationNumber: string;
  routeId?: string;
  totalSeats: number;
  studentSeats: number;
  facultySeats: number;
  status: 'active' | 'available' | 'maintenance' | 'breakdown';
  readinessConfirmed: boolean;
  lastServiceDate?: string;
  nextServiceKm?: number;
}

export interface CreateVehiclePayload {
  busNumber: string;
  registrationNumber: string;
  routeId?: string;
  totalSeats: number;
  studentSeats: number;
  facultySeats: number;
}

export interface ImportPreviewDTO {
  entityType: 'users' | 'vehicles';
  totalRows: number;
  validCount: number;
  duplicateIds: string[];
  errors: { rowIndex: number; identifier: string; message: string }[];
  previewRows: Record<string, unknown>[];
  canCommit: boolean;
}

export interface ImportCommitDTO {
  entityType: 'users' | 'vehicles';
  createdCount: number;
  skippedCount: number;
  createdIds: string[];
}

function mapDemoUserToAdminDTO(u: (typeof DEMO_STAFF_DIRECTORY)[number]): AdminUserDTO {
  return {
    uid: u.uid,
    institutionalId: u.identifier,
    authEmail: `${u.identifier.toLowerCase()}@transitcore.campus.edu`,
    displayName: u.displayName,
    role: u.role,
    status: u.status,
    department: u.department,
    phone: u.phone,
    assignedVehicleId: u.assignedVehicleId,
  };
}

export const adminService = {
  async listUsers(filters?: { role?: UserRole; status?: 'active' | 'inactive'; search?: string }): Promise<AdminUserDTO[]> {
    if (isMockApiEnabled()) {
      return DEMO_STAFF_DIRECTORY.map(mapDemoUserToAdminDTO).filter((u) => {
        if (filters?.role && u.role !== filters.role) return false;
        if (filters?.status && u.status !== filters.status) return false;
        return true;
      });
    }

    const params = new URLSearchParams();
    if (filters?.role) params.set('role', filters.role);
    if (filters?.status) params.set('status', filters.status);
    if (filters?.search) params.set('search', filters.search);
    const qs = params.toString();
    const path = qs ? `${API_ENDPOINTS.admin.users}?${qs}` : API_ENDPOINTS.admin.users;

    const res = await apiClient.get<{ status: string; data: { users: AdminUserDTO[] } }>(path);
    return res.data.users;
  },

  async createUser(payload: CreateAdminUserPayload): Promise<AdminUserDTO> {
    if (isMockApiEnabled()) {
      throw new Error('User provisioning requires live backend mode (VITE_USE_MOCK_API=false).');
    }
    const res = await apiClient.post<{ status: string; data: { user: AdminUserDTO } }>(
      API_ENDPOINTS.admin.users,
      payload
    );
    return res.data.user;
  },

  async updateUserStatus(uid: string, status: 'active' | 'inactive'): Promise<AdminUserDTO> {
    if (isMockApiEnabled()) {
      throw new Error('Status updates require live backend mode (VITE_USE_MOCK_API=false).');
    }
    const res = await apiClient.patch<{ status: string; data: { user: AdminUserDTO } }>(
      API_ENDPOINTS.admin.userStatus(uid),
      { status }
    );
    return res.data.user;
  },

  async listVehicles(): Promise<FleetVehicleDTO[]> {
    if (isMockApiEnabled()) {
      return DEMO_VEHICLES.map((v) => ({
        vehicleId: v.id,
        busNumber: v.busNumber,
        registrationNumber: v.registrationNumber,
        routeId: v.routeId,
        totalSeats: v.totalSeats,
        studentSeats: v.studentSeats,
        facultySeats: v.facultySeats,
        status: v.status,
        readinessConfirmed: v.readinessConfirmed,
        lastServiceDate: v.lastServiceDate,
        nextServiceKm: v.nextServiceKm,
      }));
    }
    const res = await apiClient.get<{ status: string; data: { vehicles: FleetVehicleDTO[] } }>(
      API_ENDPOINTS.fleet.vehicles
    );
    return res.data.vehicles;
  },

  async createVehicle(payload: CreateVehiclePayload): Promise<FleetVehicleDTO> {
    if (isMockApiEnabled()) {
      throw new Error('Vehicle registration requires live backend mode (VITE_USE_MOCK_API=false).');
    }
    const res = await apiClient.post<{ status: string; data: { vehicle: FleetVehicleDTO } }>(
      API_ENDPOINTS.fleet.vehicles,
      payload
    );
    return res.data.vehicle;
  },

  async updateVehicleStatus(
    vehicleId: string,
    status: FleetVehicleDTO['status']
  ): Promise<FleetVehicleDTO> {
    if (isMockApiEnabled()) {
      throw new Error('Vehicle updates require live backend mode (VITE_USE_MOCK_API=false).');
    }
    const res = await apiClient.patch<{ status: string; data: { vehicle: FleetVehicleDTO } }>(
      API_ENDPOINTS.fleet.vehicleById(vehicleId),
      { status }
    );
    return res.data.vehicle;
  },

  async previewImport(
    entityType: 'users' | 'vehicles',
    records: Record<string, unknown>[]
  ): Promise<ImportPreviewDTO> {
    if (isMockApiEnabled()) {
      throw new Error('Data import preview requires live backend mode (VITE_USE_MOCK_API=false).');
    }
    const res = await apiClient.post<{ status: string; data: { preview: ImportPreviewDTO } }>(
      API_ENDPOINTS.admin.importPreview,
      { entityType, records }
    );
    return res.data.preview;
  },

  async commitImport(
    entityType: 'users' | 'vehicles',
    records: Record<string, unknown>[]
  ): Promise<ImportCommitDTO> {
    if (isMockApiEnabled()) {
      throw new Error('Data import commit requires live backend mode (VITE_USE_MOCK_API=false).');
    }
    const res = await apiClient.post<{ status: string; data: { result: ImportCommitDTO } }>(
      API_ENDPOINTS.admin.importCommit,
      { entityType, records }
    );
    return res.data.result;
  },
};

export function formatUserDisplayMeta(user: AuthUser | null): string {
  if (!user) return '';
  return user.department ? `${user.institutionalId} • ${user.department}` : user.institutionalId;
}
