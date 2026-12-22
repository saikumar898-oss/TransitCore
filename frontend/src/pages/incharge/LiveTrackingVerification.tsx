import React, { useEffect, useState } from 'react';
import { Navigation, RefreshCw, Square } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, DualGPSBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button } from '../../components/ui';
import { useAssignedActiveTrip } from '../../hooks/useAssignedActiveTrip';
import { useGeolocationTracker } from '../../hooks/useGeolocationTracker';
import { gpsService, type CanonicalBusLocationDTO } from '../../services/gpsService';

export const LiveTrackingVerification: React.FC = () => {
  const activeTrip = useAssignedActiveTrip();
  const vehicleId = activeTrip?.vehicleId ?? '';
  const tripId = activeTrip?.tripId ?? '';

  const tracker = useGeolocationTracker(vehicleId, tripId, 6000);
  const [subscribedLoc, setSubscribedLoc] = useState<CanonicalBusLocationDTO | null>(null);

  useEffect(() => {
    setSubscribedLoc(null);
    if (!vehicleId) return;
    const unsub = gpsService.subscribeVehicleLocation(vehicleId, (loc) => {
      setSubscribedLoc(loc);
    });
    return () => unsub();
  }, [vehicleId]);

  const canonical = subscribedLoc ?? tracker.canonical;
  const status = canonical?.status ?? 'OFFLINE';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {status === 'GPS_MISMATCH' && (
        <Alert variant="warning" title="GPS Mismatch Detected">
          Driver and Incharge coordinates diverge by {canonical?.haversineDistanceMeters ?? '—'}m (threshold:{' '}
          {canonical?.thresholdMeters ?? 100}m). Verify onboard device placement.
        </Alert>
      )}
      {tracker.error && <Alert variant="danger">{tracker.error}</Alert>}

      <Card
        title={`Dual GPS Comparison (${vehicleId})`}
        subtitle={
          canonical?.haversineDistanceMeters !== null && canonical?.haversineDistanceMeters !== undefined
            ? `Haversine delta: ${canonical.haversineDistanceMeters}m (max ${canonical.thresholdMeters}m)`
            : 'Independent Driver & Bus Incharge signal verification'
        }
        action={<DualGPSBadge state={status} />}
      >
        <ResponsiveGrid columns={2}>
          <div className="tc-inline-card">
            <div className="tc-supporting-text">Driver GPS Stream</div>
            <div style={{ fontWeight: 700, marginTop: '4px' }}>
              {canonical?.driverStream
                ? canonical.driverStream.stopped
                  ? 'TRACKING STOPPED'
                  : 'ACTIVE'
                : 'AWAITING SIGNAL'}
            </div>
            <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
              {canonical?.driverStream
                ? `${new Date(canonical.driverStream.capturedAt).toLocaleTimeString()} • ±${canonical.driverStream.accuracyMeters}m`
                : 'No driver sample received yet.'}
            </div>
          </div>

          <div className="tc-inline-card">
            <div className="tc-supporting-text">Incharge GPS Stream (This Device)</div>
            <div style={{ fontWeight: 700, marginTop: '4px' }}>
              {tracker.isTracking ? 'SHARING LIVE' : canonical?.inchargeStream ? 'LAST SAMPLE' : 'STOPPED'}
            </div>
            <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
              {tracker.lastPosition
                ? `${new Date(tracker.lastPosition.capturedAt).toLocaleTimeString()} • ±${tracker.lastPosition.accuracyMeters}m`
                : canonical?.inchargeStream
                  ? `${new Date(canonical.inchargeStream.capturedAt).toLocaleTimeString()} • ±${canonical.inchargeStream.accuracyMeters}m`
                  : 'Click Start Live Tracking to share independent location.'}
            </div>
          </div>
        </ResponsiveGrid>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          {!tracker.isTracking ? (
            <Button variant="primary" leftIcon={<Navigation size={15} />} onClick={tracker.startTracking}>
              Start Live Tracking
            </Button>
          ) : (
            <Button variant="danger" leftIcon={<Square size={15} />} onClick={tracker.stopTracking}>
              Stop Live Tracking
            </Button>
          )}
          {tracker.pendingOfflineCount > 0 && (
            <Button variant="outline" leftIcon={<RefreshCw size={14} />} onClick={tracker.syncNow}>
              Sync Offline Queue ({tracker.pendingOfflineCount})
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default LiveTrackingVerification;
