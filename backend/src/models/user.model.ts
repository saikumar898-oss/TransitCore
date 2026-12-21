export const USER_ROLES = ['student', 'driver', 'incharge', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['active', 'inactive'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const PASSENGER_CATEGORIES = ['student', 'faculty'] as const;
export type PassengerCategory = (typeof PASSENGER_CATEGORIES)[number];

export interface InstitutionalUserRecord {
  uid: string;
  institutionalId: string;
  authEmail: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  passengerCategory?: PassengerCategory;
  department?: string;
  phone?: string;
  assignedVehicleId?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface CreateUserInput {
  institutionalId: string;
  password: string;
  displayName: string;
  role: UserRole;
  authEmail?: string;
  passengerCategory?: PassengerCategory;
  department?: string;
  phone?: string;
  assignedVehicleId?: string;
}

export interface UpdateUserInput {
  institutionalId?: string;
  displayName?: string;
  role?: UserRole;
  passengerCategory?: PassengerCategory;
  department?: string;
  phone?: string;
  assignedVehicleId?: string;
}

export interface UserFilterQuery {
  role?: UserRole;
  status?: UserStatus;
  search?: string;
}
