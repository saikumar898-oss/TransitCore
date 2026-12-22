import type {
  CanonicalBusLocation,
  CanonicalCoordinate,
  DualGpsVerificationStatus,
  GpsPingInput,
  GpsSourceRole,
  GpsStreamSample,
  TripLocationHistoryEntry,
} from '../models/gps.model';
import type { RouteRecord } from '../models/routeTrip.model';
import type { InstitutionalUserRecord } from '../models/user.model';
import {
  FirestoreGpsRepository,
  type IGpsRepository,
} from '../repositories/gps.repository';
import {
  FirestoreRouteRepository,
  FirestoreTripRepository,
  type RouteRepository,
  type TripRepository,
} from '../repositories/routeTrip.repository';
import { HttpError } from '../utils/appError';
import { projectOnRoute } from './routeGeometry';

const EARTH_RADIUS_M = 6_371_000;
const DEFAULT_BASE_THRESHOLD_M = 100;
const DEFAULT_FRESH_MS = 30_000;
const DEFAULT_OFFLINE_MS = 180_000;
const MAX_ACCEPTED_ACCURACY_M = 500;
const ARRIVAL_GEOFENCE_M = 120;

export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_M * c);
}

export function computeAccuracyAwareThreshold(
  accA: number,
  accB: number,
  baseThresholdMeters = DEFAULT_BASE_THRESHOLD_M
): number {
  return Math.max(baseThresholdMeters, Math.round(accA + accB + 30));
}

function validateCoordinate(ping: GpsPingInput): void {
  if (
    !Number.isFinite(ping.latitude) ||
    !Number.isFinite(ping.longitude) ||
    ping.latitude < -90 ||
    ping.latitude > 90 ||
    ping.longitude < -180 ||
    ping.longitude > 180
  ) {
    throw new HttpError(400, 'INVALID_GPS_COORDINATES', 'GPS latitude/longitude out of bounds.');
  }
  if (!Number.isFinite(ping.accuracyMeters) || ping.accuracyMeters < 0 || ping.accuracyMeters > MAX_ACCEPTED_ACCURACY_M) {
    throw new HttpError(
      400,
      'INVALID_GPS_ACCURACY',
      `GPS accuracy (${ping.accuracyMeters}m) exceeds maximum accepted threshold (${MAX_ACCEPTED_ACCURACY_M}m).`
    );
  }
  const capturedMs = Date.parse(ping.capturedAt);
  if (Number.isNaN(capturedMs) || capturedMs > Date.now() + 10_000) {
    throw new HttpError(400, 'INVALID_GPS_TIMESTAMP', 'capturedAt must be a valid ISO timestamp.');
  }
  if (ping.speedKmh != null && (!Number.isFinite(ping.speedKmh) || ping.speedKmh < 0 || ping.speedKmh > 140)) {
    throw new HttpError(400, 'INVALID_GPS_SPEED', 'Speed must be between 0 and 140 km/h.');
  }
  if (ping.headingDeg != null && (!Number.isFinite(ping.headingDeg) || ping.headingDeg < 0 || ping.headingDeg >= 360)) {
    throw new HttpError(400, 'INVALID_GPS_HEADING', 'Heading must be in [0, 360).');
  }
}

function toCanonicalCoord(sample: GpsStreamSample): CanonicalCoordinate {
  return {
    latitude: sample.latitude,
    longitude: sample.longitude,
    accuracyMeters: sample.accuracyMeters,
    speedKmh: sample.speedKmh,
    headingDeg: sample.headingDeg,
    capturedAt: sample.capturedAt,
    source: sample.role,
  };
}

export function evaluateDualGpsStreams(
  vehicleId: string,
  tripId: string,
  driverStream: GpsStreamSample | null,
  inchargeStream: GpsStreamSample | null,
  route: RouteRecord | null,
  nowMs: number = Date.now(),
  baseThresholdMeters = DEFAULT_BASE_THRESHOLD_M
): CanonicalBusLocation {
  // A previous trip's device must never verify the current trip.
  if (driverStream?.tripId !== tripId || driverStream?.vehicleId !== vehicleId) driverStream = null;
  if (inchargeStream?.tripId !== tripId || inchargeStream?.vehicleId !== vehicleId) inchargeStream = null;
  if (driverStream && inchargeStream && driverStream.uid === inchargeStream.uid) inchargeStream = null;
  const driverStopped = Boolean(driverStream?.stopped);
  const inchargeStopped = Boolean(inchargeStream?.stopped);

  const driverAge = driverStream && !driverStopped ? nowMs - Date.parse(driverStream.capturedAt) : Infinity;
  const inchargeAge = inchargeStream && !inchargeStopped ? nowMs - Date.parse(inchargeStream.capturedAt) : Infinity;

  const driverFresh = driverAge >= -10_000 && driverAge <= DEFAULT_FRESH_MS;
  const inchargeFresh = inchargeAge >= -10_000 && inchargeAge <= DEFAULT_FRESH_MS;

  let status: DualGpsVerificationStatus = 'OFFLINE';
  let canonicalLocation: CanonicalCoordinate | null = null;
  let haversineMeters: number | null = null;
  let thresholdMeters = baseThresholdMeters;

  if (driverStopped && inchargeStopped) {
    status = 'TRACKING_STOPPED';
  } else if (driverFresh && inchargeFresh && driverStream && inchargeStream) {
    haversineMeters = haversineDistanceMeters(
      driverStream.latitude,
      driverStream.longitude,
      inchargeStream.latitude,
      inchargeStream.longitude
    );
    thresholdMeters = computeAccuracyAwareThreshold(
      driverStream.accuracyMeters,
      inchargeStream.accuracyMeters,
      baseThresholdMeters
    );
    const preferred =
      driverStream.accuracyMeters <= inchargeStream.accuracyMeters ? driverStream : inchargeStream;
    canonicalLocation = toCanonicalCoord(preferred);
    status = haversineMeters <= thresholdMeters ? 'DUAL_VERIFIED' : 'GPS_MISMATCH';
  } else if (driverFresh && driverStream) {
    status = 'DRIVER_ONLY';
    canonicalLocation = toCanonicalCoord(driverStream);
  } else if (inchargeFresh && inchargeStream) {
    status = 'INCHARGE_ONLY';
    canonicalLocation = toCanonicalCoord(inchargeStream);
  } else {
    // Neither stream is fresh; check if any recent sample exists within offline window
    const candidates = [driverStream, inchargeStream].filter(
      (s): s is GpsStreamSample => Boolean(s && !s.stopped)
    );
    if (candidates.length === 0) {
      status = driverStopped || inchargeStopped ? 'TRACKING_STOPPED' : 'OFFLINE';
    } else {
      candidates.sort((a, b) => Date.parse(b.capturedAt) - Date.parse(a.capturedAt));
      const latest = candidates[0];
      const latestAge = nowMs - Date.parse(latest.capturedAt);
      canonicalLocation = toCanonicalCoord(latest);
      status = latestAge <= DEFAULT_OFFLINE_MS ? 'STALE_LOCATION' : 'OFFLINE';
    }
  }

  // Route intelligence: progress, next stop, corridor deviation, geofence, ETA
  let routeProgressPct: number | null = null;
  let nextStopName: string | null = null;
  let etaMinutes: number | null = null;
  let etaStatus: 'available' | 'insufficient_data' = 'insufficient_data';
  let deviationAlert = false;
  let deviationMeters: number | null = null;
  let geofenceArrived = false;

  if (canonicalLocation && route && route.stops.length > 0) {
    const sortedStops = [...route.stops].sort((a, b) => a.order - b.order);
    const projection = projectOnRoute({lat: canonicalLocation.latitude, lng: canonicalLocation.longitude}, route);
    const usable = status === 'DUAL_VERIFIED' || status === 'DRIVER_ONLY' || status === 'INCHARGE_ONLY';
    deviationMeters = projection ? Math.round(projection.distance) : null;
    deviationAlert = Boolean(usable && projection && projection.distance - canonicalLocation.accuracyMeters > 100);

    const finalStop = sortedStops[sortedStops.length - 1];
    const distToCampus = haversineDistanceMeters(
      canonicalLocation.latitude,
      canonicalLocation.longitude,
      finalStop.lat,
      finalStop.lng
    );
    geofenceArrived = Boolean(projection && usable &&
      distToCampus + canonicalLocation.accuracyMeters <= ARRIVAL_GEOFENCE_M);
    routeProgressPct = usable && projection && !deviationAlert ? Math.round(projection.along / projection.total * 100) : null;
    if (usable && projection && !deviationAlert) {
      nextStopName = sortedStops.find(stop => {
        const projectedStop = projectOnRoute(stop, route);
        return projectedStop && projectedStop.along >= projection.along;
      })?.name ?? null;
    }

    if (
      (status === 'DUAL_VERIFIED' || status === 'DRIVER_ONLY' || status === 'INCHARGE_ONLY') &&
      canonicalLocation.speedKmh !== null &&
      canonicalLocation.speedKmh >= 3 && projection && !deviationAlert
    ) {
      const remainingKm = (projection.total - projection.along) / 1000;
      etaMinutes = Math.max(1, Math.round((remainingKm / canonicalLocation.speedKmh) * 60));
      etaStatus = 'available';
    }
  }

  return {
    vehicleId,
    tripId,
    status,
    canonicalLocation,
    driverStream,
    inchargeStream,
    haversineDistanceMeters: haversineMeters,
    thresholdMeters,
    routeProgressPct,
    nextStopName,
    etaMinutes,
    etaStatus,
    deviationAlert,
    deviationMeters,
    geofenceArrived,
    updatedAt: new Date(nowMs).toISOString(),
  };
}

export class GpsVerificationService {
  constructor(
    private readonly gpsRepo: IGpsRepository = new FirestoreGpsRepository(),
    private readonly tripRepo: TripRepository = new FirestoreTripRepository(),
    private readonly routeRepo: RouteRepository = new FirestoreRouteRepository()
  ) {}

  private async assertTripWriteAccess(
    actor: InstitutionalUserRecord,
    vehicleId: string,
    tripId: string
  ): Promise<{ role: GpsSourceRole; routeId: string }> {
    if (actor.role !== 'driver' && actor.role !== 'incharge') {
      throw new HttpError(403, 'FORBIDDEN_ROLE', 'Only assigned drivers or bus incharges may upload GPS streams.');
    }

    const trip = await this.tripRepo.findById(tripId);
    if (!trip) {
      throw new HttpError(404, 'TRIP_NOT_FOUND', 'Active trip not found.');
    }
    if (trip.vehicleId !== vehicleId) {
      throw new HttpError(403, 'FORBIDDEN_VEHICLE_SCOPE', 'Vehicle does not match active trip.');
    }
    if (trip.status !== 'in_progress') {
      throw new HttpError(409, 'TRIP_NOT_ACTIVE', 'GPS location uploads are allowed only during active trips.');
    }
    if (actor.role === 'driver' && trip.driverUid !== actor.uid) {
      throw new HttpError(403, 'FORBIDDEN_TRIP_SCOPE', 'You are not assigned as driver for this trip.');
    }
    if (actor.role === 'incharge' && trip.inchargeUid !== actor.uid) {
      throw new HttpError(403, 'FORBIDDEN_TRIP_SCOPE', 'You are not assigned as bus incharge for this trip.');
    }

    return { role: actor.role, routeId: trip.routeId };
  }

  async ingestPing(
    actor: InstitutionalUserRecord,
    ping: GpsPingInput
  ): Promise<CanonicalBusLocation> {
    validateCoordinate(ping);
    const { role, routeId } = await this.assertTripWriteAccess(actor, ping.vehicleId, ping.tripId);

    ping = { ...ping, idempotencyKey: `${actor.uid}:${ping.tripId}:${ping.idempotencyKey ?? ping.capturedAt}` };
    // A history entry alone does not prove canonical persistence succeeded.
    // Retries must still pass through the stale-safe canonical transaction.

    const nowIso = new Date().toISOString();
    const stored = await this.gpsRepo.getCanonical(ping.vehicleId);
    const existingCanonical = stored?.tripId === ping.tripId ? stored : null;
    const existingStream =
      role === 'driver'
        ? existingCanonical?.driverStream ?? null
        : existingCanonical?.inchargeStream ?? null;

    const sample: GpsStreamSample = {
      uid: actor.uid,
      role,
      vehicleId: ping.vehicleId,
      tripId: ping.tripId,
      latitude: ping.latitude,
      longitude: ping.longitude,
      accuracyMeters: ping.accuracyMeters,
      speedKmh: ping.speedKmh ?? null,
      headingDeg: ping.headingDeg ?? null,
      capturedAt: ping.capturedAt,
      serverReceivedAt: nowIso,
      stopped: false,
    };
    if (existingStream && Date.parse(sample.capturedAt) > Date.parse(existingStream.capturedAt)) {
      const seconds = (Date.parse(sample.capturedAt) - Date.parse(existingStream.capturedAt)) / 1000;
      const distance = haversineDistanceMeters(existingStream.latitude, existingStream.longitude, sample.latitude, sample.longitude);
      const minimumTravel = Math.max(0, distance - sample.accuracyMeters - existingStream.accuracyMeters);
      if (minimumTravel / seconds * 3.6 > 140) {
        throw new HttpError(422, 'UNREALISTIC_GPS_MOVEMENT', 'Location jump exceeds plausible bus movement.');
      }
    }

    await this.gpsRepo.appendHistory({
      tripId: ping.tripId,
      vehicleId: ping.vehicleId,
      sourceRole: role,
      uid: actor.uid,
      latitude: ping.latitude,
      longitude: ping.longitude,
      accuracyMeters: ping.accuracyMeters,
      speedKmh: ping.speedKmh ?? null,
      headingDeg: ping.headingDeg ?? null,
      capturedAt: ping.capturedAt,
      serverReceivedAt: nowIso,
      idempotencyKey: ping.idempotencyKey,
    });

    // Never allow historical offline-synced pings to overwrite newer live locations
    const incomingMs = Date.parse(ping.capturedAt);
    const existingMs = existingStream ? Date.parse(existingStream.capturedAt) : 0;
    const chosenStream = existingStream && incomingMs < existingMs ? existingStream : sample;

    const nextDriver = role === 'driver' ? chosenStream : existingCanonical?.driverStream ?? null;
    const nextIncharge = role === 'incharge' ? chosenStream : existingCanonical?.inchargeStream ?? null;
    const route = await this.routeRepo.findById(routeId);

    const canonical = evaluateDualGpsStreams(
      ping.vehicleId,
      ping.tripId,
      nextDriver,
      nextIncharge,
      route
    );
    await this.gpsRepo.saveCanonical(canonical);
    return (await this.gpsRepo.getCanonical(ping.vehicleId)) ?? canonical;
  }

  async syncOfflineBatch(
    actor: InstitutionalUserRecord,
    pings: GpsPingInput[]
  ): Promise<{ processed: number; canonical: CanonicalBusLocation | null }> {
    const sorted = [...pings].sort(
      (a, b) => Date.parse(a.capturedAt) - Date.parse(b.capturedAt)
    );
    let latest: CanonicalBusLocation | null = null;
    for (const ping of sorted) {
      latest = await this.ingestPing(actor, ping);
    }
    return { processed: sorted.length, canonical: latest };
  }

  async stopTracking(
    actor: InstitutionalUserRecord,
    vehicleId: string,
    tripId: string
  ): Promise<CanonicalBusLocation> {
    if (actor.role !== 'driver' && actor.role !== 'incharge' && actor.role !== 'admin') {
      throw new HttpError(403, 'FORBIDDEN_ROLE', 'Unauthorized to stop GPS tracking.');
    }
    const trip = await this.tripRepo.findById(tripId);
    if (!trip || trip.vehicleId !== vehicleId ||
      (actor.role !== 'admin' && (actor.role === 'driver' ? trip.driverUid : trip.inchargeUid) !== actor.uid)) {
      throw new HttpError(403, 'FORBIDDEN_TRIP_SCOPE', 'Not assigned to this trip.');
    }
    const stored = await this.gpsRepo.getCanonical(vehicleId);
    const existing = stored?.tripId === tripId ? stored : null;
    const nowIso = new Date().toISOString();

    const stoppedSample = (prev: GpsStreamSample | null, role: GpsSourceRole): GpsStreamSample | null =>
      prev ? { ...prev, stopped: true, serverReceivedAt: nowIso } : null;

    const nextDriver =
      actor.role === 'driver' || actor.role === 'admin'
        ? stoppedSample(existing?.driverStream ?? null, 'driver')
        : existing?.driverStream ?? null;
    const nextIncharge =
      actor.role === 'incharge' || actor.role === 'admin'
        ? stoppedSample(existing?.inchargeStream ?? null, 'incharge')
        : existing?.inchargeStream ?? null;

    const route = trip ? await this.routeRepo.findById(trip.routeId) : null;
    const canonical = evaluateDualGpsStreams(vehicleId, tripId, nextDriver, nextIncharge, route);
    await this.gpsRepo.saveCanonical(canonical);
    return (await this.gpsRepo.getCanonical(vehicleId)) ?? canonical;
  }

  async stopCompletedTrip(vehicleId: string, tripId: string): Promise<void> {
    const stored = await this.gpsRepo.getCanonical(vehicleId);
    if (!stored || stored.tripId !== tripId) return;
    const nowIso = new Date().toISOString();
    const stop = (sample: GpsStreamSample | null) =>
      sample ? { ...sample, stopped: true, serverReceivedAt: nowIso } : null;
    const canonical = evaluateDualGpsStreams(
      vehicleId, tripId, stop(stored.driverStream), stop(stored.inchargeStream), null
    );
    await this.gpsRepo.saveCanonical({
      ...canonical, status: 'TRACKING_STOPPED', etaMinutes: null, etaStatus: 'insufficient_data',
    });
  }

  async getVehicleLocation(
    actor: InstitutionalUserRecord,
    vehicleId: string
  ): Promise<CanonicalBusLocation | null> {
    if (actor.role === 'student') {
      if (!actor.assignedVehicleId || actor.assignedVehicleId !== vehicleId) {
        throw new HttpError(403, 'FORBIDDEN_VEHICLE_SCOPE', 'Students may only view their assigned bus.');
      }
    } else if (actor.role === 'driver' || actor.role === 'incharge') {
      // Live crew access follows the current active trip, not a stale profile assignment.
      const activeTrip = (await this.tripRepo.listAll()).find(trip =>
        trip.status === 'in_progress' && trip.vehicleId === vehicleId &&
        (actor.role === 'driver' ? trip.driverUid === actor.uid : trip.inchargeUid === actor.uid));
      if (!activeTrip) {
        throw new HttpError(403, 'FORBIDDEN_TRIP_SCOPE', 'Live GPS is limited to your assigned active trip.');
      }
    } else if (actor.role !== 'admin') {
      throw new HttpError(403, 'FORBIDDEN_ROLE', 'Unauthorized GPS access.');
    }
    const record = await this.gpsRepo.getCanonical(vehicleId);
    return record ? this.refreshLocation(record) : null;
  }

  async listFleetLocations(actor: InstitutionalUserRecord): Promise<CanonicalBusLocation[]> {
    if (actor.role !== 'admin') {
      throw new HttpError(403, 'FORBIDDEN_ROLE', 'Only Transport Administrators may view fleet-wide GPS.');
    }
    return Promise.all((await this.gpsRepo.listAllCanonical()).map(record => this.refreshLocation(record)));
  }

  private async refreshLocation(record: CanonicalBusLocation): Promise<CanonicalBusLocation> {
    const trip = await this.tripRepo.findById(record.tripId);
    if (!trip || trip.status !== 'in_progress') {
      return { ...record, status: 'TRACKING_STOPPED', etaMinutes: null, etaStatus: 'insufficient_data' };
    }
    return evaluateDualGpsStreams(record.vehicleId, record.tripId, record.driverStream, record.inchargeStream,
      await this.routeRepo.findById(trip.routeId));
  }

  async getTripHistory(
    actor: InstitutionalUserRecord,
    tripId: string
  ): Promise<TripLocationHistoryEntry[]> {
    if (actor.role === 'student') {
      throw new HttpError(403, 'FORBIDDEN_ROLE', 'Students cannot access raw trip location history.');
    }
    const trip = await this.tripRepo.findById(tripId);
    if (!trip || (actor.role !== 'admin' && trip.driverUid !== actor.uid && trip.inchargeUid !== actor.uid)) {
      throw new HttpError(403, 'FORBIDDEN_TRIP_SCOPE', 'History is limited to assigned trip staff.');
    }
    return this.gpsRepo.listHistory(tripId);
  }
}
