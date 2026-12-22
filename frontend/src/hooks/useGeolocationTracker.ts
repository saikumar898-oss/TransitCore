import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, isMockApiEnabled } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import {
  gpsService,
  type CanonicalBusLocationDTO,
  type GpsPingPayload,
} from '../services/gpsService';
import {
  enqueueGpsPing,
  listPendingGpsPings,
  removeSyncedGpsPings,
} from '../utils/offlineGpsQueue';

export interface GeolocationTrackerState {
  isTracking: boolean;
  permissionState: 'prompt' | 'granted' | 'denied' | 'unsupported';
  lastPosition: GpsPingPayload | null;
  canonical: CanonicalBusLocationDTO | null;
  pendingOfflineCount: number;
  error: string | null;
  isOnline: boolean;
  startTracking: () => void;
  stopTracking: () => Promise<void>;
  syncNow: () => Promise<void>;
}

export function useGeolocationTracker(
  vehicleId: string,
  tripId: string,
  minIntervalMs = 6000
): GeolocationTrackerState {
  const { user } = useAuth();
  const ownerUid = user?.uid;
  const watchIdRef = useRef<number | null>(null);
  const syncing = useRef(false);
  const generation = useRef(0);
  const lastSentAtRef = useRef<number>(0);

  const [isTracking, setIsTracking] = useState(false);
  const [permissionState, setPermissionState] = useState<
    'prompt' | 'granted' | 'denied' | 'unsupported'
  >(typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'prompt' : 'unsupported');
  const [lastPosition, setLastPosition] = useState<GpsPingPayload | null>(null);
  const [canonical, setCanonical] = useState<CanonicalBusLocationDTO | null>(null);
  const [pendingOfflineCount, setPendingOfflineCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const refreshPendingCount = useCallback(async () => {
    try {
      const count = (await listPendingGpsPings()).filter(p => p.ownerUid === ownerUid && p.tripId === tripId).length;
      setPendingOfflineCount(count);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Cannot read local GPS storage.');
    }
  }, [ownerUid, tripId]);

  const syncNow = useCallback(async () => {
    if (!ownerUid || syncing.current || isMockApiEnabled() || !navigator.onLine) return;
    syncing.current = true;
    const currentGeneration = generation.current;
    try {
      const queued = (await listPendingGpsPings()).filter(p => p.ownerUid === ownerUid && p.tripId === tripId).slice(0, 100);
      if (queued.length === 0 || generation.current !== currentGeneration) return;
      const res = await gpsService.syncOfflineBatch(queued);
      await removeSyncedGpsPings(queued.map((p) => p.idempotencyKey));
      if (res.canonical && generation.current === currentGeneration) setCanonical(res.canonical);
      await refreshPendingCount();
    } catch (failure) {
      if (generation.current === currentGeneration) {
        setError(failure instanceof Error ? failure.message : 'Queued GPS synchronization failed.');
      }
    } finally { syncing.current = false; }
  }, [refreshPendingCount, ownerUid, tripId]);

  useEffect(() => {
    refreshPendingCount();
    const handleOnline = () => {
      setIsOnline(true);
      syncNow();
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    const retry = window.setInterval(() => void syncNow(), 15000);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.clearInterval(retry);
    };
  }, [refreshPendingCount, syncNow]);

  const clearWatcher = useCallback(() => {
    generation.current++;
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const stopTracking = useCallback(async () => {
    clearWatcher();
    setIsTracking(false);
    if (!isMockApiEnabled()) {
      try {
        const updated = await gpsService.stopTracking(vehicleId, tripId);
        setCanonical(updated);
      } catch {
        // Ignore network errors when stopping locally
      }
    }
  }, [clearWatcher, vehicleId, tripId]);

  useEffect(() => {
    setIsTracking(false);
    setCanonical(null);
    setLastPosition(null);
    lastSentAtRef.current = 0;
    return () => {
      clearWatcher();
    };
  }, [clearWatcher, ownerUid, tripId, vehicleId]);

  const startTracking = useCallback(() => {
    if (watchIdRef.current !== null) return; // Prevent duplicate watchers
    if (!ownerUid || !vehicleId || !tripId || isMockApiEnabled()) {
      setError('A signed-in driver or incharge with an authorized active trip is required.');
      return;
    }
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setPermissionState('unsupported');
      setError('Browser Geolocation API is not supported on this device.');
      return;
    }

    setError(null);
    setIsTracking(true);
    const currentGeneration = ++generation.current;

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        if (generation.current !== currentGeneration) return;
        setPermissionState('granted');
        const nowMs = Date.now();
        const interval = pos.coords.speed == null ? 10000 : pos.coords.speed < 1 ? 20000 : Math.max(3000, minIntervalMs);
        if (nowMs - lastSentAtRef.current < interval) return;
        lastSentAtRef.current = nowMs;

        const speedKmh =
          typeof pos.coords.speed === 'number' && !Number.isNaN(pos.coords.speed)
            ? Math.round(pos.coords.speed * 3.6 * 10) / 10
            : null;
        const headingDeg =
          typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading)
            ? Math.round(pos.coords.heading) % 360
            : null;

        const ping: GpsPingPayload = {
          vehicleId,
          tripId,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracyMeters: Math.round(pos.coords.accuracy),
          speedKmh,
          headingDeg,
          capturedAt: new Date(pos.timestamp).toISOString(),
          idempotencyKey: `${ownerUid}-${vehicleId}-${tripId}-${pos.timestamp}`,
        };

        setLastPosition(ping);

        if (isMockApiEnabled()) return;

        try {
          // Persist before sending so a process crash cannot silently lose an upload.
          await enqueueGpsPing({ ...ping, ownerUid, idempotencyKey: ping.idempotencyKey! });
          await refreshPendingCount();
          if (!navigator.onLine || generation.current !== currentGeneration) return;
          const updated = await gpsService.uploadPing(ping);
          await removeSyncedGpsPings([ping.idempotencyKey!]);
          if (generation.current === currentGeneration) setCanonical(updated);
        } catch (failure) {
          if (generation.current !== currentGeneration) return;
          if (failure instanceof ApiError && [400, 403, 409, 422].includes(failure.status)) {
            await removeSyncedGpsPings([ping.idempotencyKey!]).catch(() => undefined);
            if ([403, 409].includes(failure.status)) { clearWatcher(); setIsTracking(false); }
          }
          setError(failure instanceof Error ? failure.message : 'GPS persistence/upload failed.');
        } finally {
          void refreshPendingCount();
        }
      },
      (geoErr) => {
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setPermissionState('denied');
          setError('Location permission denied. Enable GPS access in browser settings.');
          clearWatcher();
          setIsTracking(false);
        } else {
          setError(geoErr.message || 'Unable to read device GPS signal.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 4000,
        timeout: 12000,
      }
    );
  }, [vehicleId, tripId, ownerUid, minIntervalMs, clearWatcher, refreshPendingCount]);

  return {
    isTracking,
    permissionState,
    lastPosition,
    canonical,
    pendingOfflineCount,
    error,
    isOnline,
    startTracking,
    stopTracking,
    syncNow,
  };
}
