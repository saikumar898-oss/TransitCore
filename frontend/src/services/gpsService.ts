import { apiClient, getApiBaseUrl, getAuthToken, isMockApiEnabled } from './apiClient';
import { API_ENDPOINTS } from './endpoints';

export type DualGpsVerificationStatus =
  | 'DUAL_VERIFIED'
  | 'DRIVER_ONLY'
  | 'INCHARGE_ONLY'
  | 'GPS_MISMATCH'
  | 'STALE_LOCATION'
  | 'OFFLINE'
  | 'TRACKING_STOPPED';

export interface GpsStreamSampleDTO {
  uid: string;
  role: 'driver' | 'incharge';
  vehicleId: string;
  tripId: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh: number | null;
  headingDeg: number | null;
  capturedAt: string;
  serverReceivedAt: string;
  stopped?: boolean;
}

export interface CanonicalBusLocationDTO {
  vehicleId: string;
  tripId: string;
  status: DualGpsVerificationStatus;
  canonicalLocation: {
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    speedKmh: number | null;
    headingDeg: number | null;
    capturedAt: string;
    source: 'driver' | 'incharge';
  } | null;
  driverStream: GpsStreamSampleDTO | null;
  inchargeStream: GpsStreamSampleDTO | null;
  haversineDistanceMeters: number | null;
  thresholdMeters: number;
  routeProgressPct: number | null;
  nextStopName: string | null;
  etaMinutes: number | null;
  etaStatus: 'available' | 'insufficient_data';
  deviationAlert: boolean;
  deviationMeters: number | null;
  geofenceArrived: boolean;
  updatedAt: string;
}

export interface GpsPingPayload {
  vehicleId: string;
  tripId: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh: number | null;
  headingDeg: number | null;
  capturedAt: string;
  idempotencyKey?: string;
}

export interface TripLocationHistoryDTO {
  historyId: string;
  tripId: string;
  vehicleId: string;
  sourceRole: 'driver' | 'incharge';
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh: number | null;
  headingDeg: number | null;
  capturedAt: string;
}

export const gpsService = {
  async uploadPing(ping: GpsPingPayload): Promise<CanonicalBusLocationDTO> {
    const res = await apiClient.post<{ status: string; data: { location: CanonicalBusLocationDTO } }>(
      API_ENDPOINTS.gps.ping,
      ping
    );
    return res.data.location;
  },

  async syncOfflineBatch(
    pings: GpsPingPayload[]
  ): Promise<{ processed: number; canonical: CanonicalBusLocationDTO | null }> {
    const res = await apiClient.post<{
      status: string;
      data: { processed: number; canonical: CanonicalBusLocationDTO | null };
    }>(API_ENDPOINTS.gps.sync, { pings });
    return res.data;
  },

  async stopTracking(vehicleId: string, tripId: string): Promise<CanonicalBusLocationDTO> {
    const res = await apiClient.post<{ status: string; data: { location: CanonicalBusLocationDTO } }>(
      API_ENDPOINTS.gps.stop,
      { vehicleId, tripId }
    );
    return res.data.location;
  },

  async getVehicleLocation(vehicleId: string): Promise<CanonicalBusLocationDTO | null> {
    if (isMockApiEnabled()) return null;
    const res = await apiClient.get<{ status: string; data: { location: CanonicalBusLocationDTO | null } }>(
      API_ENDPOINTS.gps.byVehicle(vehicleId)
    );
    return res.data.location;
  },

  async listFleetLocations(): Promise<CanonicalBusLocationDTO[]> {
    if (isMockApiEnabled()) return [];
    const res = await apiClient.get<{ status: string; data: { locations: CanonicalBusLocationDTO[] } }>(
      API_ENDPOINTS.gps.fleet
    );
    return res.data.locations;
  },

  async getTripHistory(tripId: string): Promise<TripLocationHistoryDTO[]> {
    if (isMockApiEnabled()) return [];
    const res = await apiClient.get<{ status: string; data: { history: TripLocationHistoryDTO[] } }>(
      API_ENDPOINTS.gps.history(tripId)
    );
    return res.data.history;
  },

  subscribeVehicleLocation(
    vehicleId: string,
    onUpdate: (loc: CanonicalBusLocationDTO | null) => void,
    onError?: (err: Error) => void
  ): () => void {
    if (isMockApiEnabled()) return () => {};

    let cancelled = false;
    let timer = 0;
    const abort = new AbortController();
    const stream = async () => {
      try {
        const token = await getAuthToken();
        const response = await fetch(`${getApiBaseUrl()}${API_ENDPOINTS.gps.byVehicle(vehicleId)}/stream`, {
          headers: { Authorization: `Bearer ${token ?? ''}` }, signal: abort.signal,
        });
        if (!response.ok || !response.body) throw new Error(`GPS stream unavailable (${response.status})`);
        const reader = response.body.getReader(), decoder = new TextDecoder();
        let pending = '';
        while (!cancelled) {
          const { value, done } = await reader.read();
          if (done) break;
          pending += decoder.decode(value, { stream: true });
          const lines = pending.split('\n');
          pending = lines.pop() ?? '';
          for (const line of lines) if (line.trim() && !cancelled) onUpdate(JSON.parse(line));
        }
      } catch (err) {
        if (!cancelled) { onUpdate(null); if (err instanceof Error) onError?.(err); }
      } finally {
        if (!cancelled) timer = window.setTimeout(stream, 2000);
      }
    };
    void stream();
    return () => {
      cancelled = true;
      abort.abort();
      window.clearTimeout(timer);
    };
  },
};
