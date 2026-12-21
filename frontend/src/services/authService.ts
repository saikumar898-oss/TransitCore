import { apiClient, ApiError, isMockApiEnabled } from './apiClient';
import { API_ENDPOINTS } from './endpoints';
import type { AuthUser } from '../types/auth';

export interface SignInPayload {
  institutionalId: string;
  password: string;
}

export interface SessionResponse {
  user: AuthUser;
}

export interface PasswordResetRequestPayload {
  email: string;
}

export interface PasswordResetConfirmPayload {
  token: string;
  newPassword: string;
}

/**
 * Authentication API service contract.
 * Does not persist credentials or fabricate authentication in mock mode.
 */
export const authService = {
  async createSession(payload: SignInPayload): Promise<SessionResponse> {
    if (isMockApiEnabled()) {
      throw new ApiError(
        'Firebase Authentication is not connected yet. No credentials were transmitted or stored.',
        501,
        'AUTH_NOT_CONFIGURED'
      );
    }
    return apiClient.post<SessionResponse>(API_ENDPOINTS.auth.session, payload, { skipAuth: true });
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    if (isMockApiEnabled()) {
      return null;
    }
    const response = await apiClient.get<SessionResponse>(API_ENDPOINTS.auth.me);
    return response.user;
  },

  async signOut(): Promise<void> {
    if (isMockApiEnabled()) {
      return;
    }
    await apiClient.post<void>(API_ENDPOINTS.auth.logout);
  },

  async requestPasswordReset(payload: PasswordResetRequestPayload): Promise<void> {
    if (isMockApiEnabled()) {
      throw new ApiError(
        'Password reset email delivery is not connected yet. No email was sent.',
        501,
        'AUTH_NOT_CONFIGURED'
      );
    }
    await apiClient.post<void>(API_ENDPOINTS.auth.forgotPassword, payload, { skipAuth: true });
  },

  async confirmPasswordReset(payload: PasswordResetConfirmPayload): Promise<void> {
    if (isMockApiEnabled()) {
      throw new ApiError(
        'Backend password reset verification is pending Firebase Auth integration.',
        501,
        'AUTH_NOT_CONFIGURED'
      );
    }
    await apiClient.post<void>(API_ENDPOINTS.auth.resetPassword, payload, { skipAuth: true });
  },
};
