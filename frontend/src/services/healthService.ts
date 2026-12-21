import { apiClient } from './apiClient';
import { API_ENDPOINTS } from './endpoints';

export interface HealthCheckResponse {
  status: string;
  service: string;
  tagline: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
}

/**
 * Checks connectivity with the live backend health endpoint (`GET /api/health`).
 */
export const healthService = {
  getHealth: (): Promise<HealthCheckResponse> =>
    apiClient.get<HealthCheckResponse>(API_ENDPOINTS.health, { skipAuth: true }),
};
