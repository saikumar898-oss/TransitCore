export type UserRole = 'student' | 'driver' | 'incharge' | 'admin';

export interface AuthUser {
  uid: string;
  institutionalId: string;
  email: string;
  authEmail?: string;
  displayName: string;
  role: UserRole;
  status?: 'active' | 'inactive';
  passengerCategory?: 'student' | 'faculty';
  department?: string;
  phone?: string;
  assignedVehicleId?: string;
}

export interface AuthState {
  user: AuthUser | null;
  portalRedirect: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDevPreview: boolean;
  authError: string | null;
}

export interface AuthContextValue extends AuthState {
  signIn: (
    institutionalId: string,
    password: string
  ) => Promise<{ user: AuthUser; portalRedirect: string }>;
  /**
   * Development-only helper to preview authenticated portal routes when VITE_USE_MOCK_API !== 'false'.
   * Disabled in real API mode and in production builds.
   */
  setDevPreviewRole: (role: UserRole | null) => void;
  signOut: () => Promise<void>;
  clearAuthError: () => void;
}
