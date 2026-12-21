export type UserRole = 'student' | 'driver' | 'incharge' | 'admin';

export interface AuthUser {
  uid: string;
  institutionalId: string;
  email: string;
  displayName: string;
  role: UserRole;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDevPreview: boolean;
}

export interface AuthContextValue extends AuthState {
  /**
   * Development-only helper to preview authenticated portal routes before Firebase Auth.
   * Disabled in production builds.
   */
  setDevPreviewRole: (role: UserRole | null) => void;
  signOut: () => Promise<void>;
}
