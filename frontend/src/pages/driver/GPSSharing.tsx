import React from 'react';
import { Navigation, RefreshCw, Square, WifiOff } from 'lucide-react';
import { Card, DualGPSBadge, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button } from '../../components/ui';
import { useAssignedActiveTrip } from '../../hooks/useAssignedActiveTrip';
import { useGeolocationTracker } from '../../hooks/useGeolocationTracker';
import { isMockApiEnabled } from '../../services/apiClient';

export const GPSSharing: React.FC = () => {
  const isMock = isMockApiEnabled();
  const activeTrip = useAssignedActiveTrip();
  const vehicleId = activeTrip?.vehicleId ?? '';
  const tripId = activeTrip?.tripId ?? '';

  const tracker = useGeolocationTracker(vehicleId, tripId, 6000);
  const status = tracker.canonical?.status ?? 'OFFLINE';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant={tracker.isOnline ? 'info' : 'warning'} title="Foreground Device GPS Sharing">
        {tracker.isOnline
          ? 'Device GPS uses adaptive foreground uploads. An assigned active trip is required. Web background tracking is not guaranteed.'
          : 'Offline: samples are stored locally when browser storage is available. Check the queue and any storage errors below.'}
      </Alert>

      {tracker.error && <Alert variant="danger">{tracker.error}</Alert>}

      <Card
        title={isMock ? 'Driver GPS Stream (Demo Fallback)' : `Driver GPS Stream (${vehicleId})`}
        subtitle={`Trip: ${tripId} • Permission: ${tracker.permissionState}`}
        action={<DualGPSBadge state={status} />}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 'var(--space-4)' }}>
            <div>
              <div className="tc-supporting-text">Connection &amp; Watcher</div>
              <div style={{ fontWeight: 600, marginTop: '4px' }}>
                <StatusBadge
                  label={tracker.isTracking ? (tracker.isOnline ? 'Tracking Live' : 'Queued Offline') : 'Stopped'}
                  tone={tracker.isTracking ? (tracker.isOnline ? 'success' : 'warning') : 'neutral'}
                />
              </div>
            </div>
            <div>
              <div className="tc-supporting-text">Last Capture</div>
              <div style={{ fontWeight: 600 }}>
                {tracker.lastPosition ? new Date(tracker.lastPosition.capturedAt).toLocaleTimeString() : 'No sample yet'}
              </div>
            </div>
            <div>
              <div className="tc-supporting-text">Accuracy / Speed</div>
              <div style={{ fontWeight: 600 }}>
                {tracker.lastPosition
                  ? `±${tracker.lastPosition.accuracyMeters}m • ${tracker.lastPosition.speedKmh ?? 'Unknown'} km/h`
                  : '—'}
              </div>
            </div>
            <div>
              <div className="tc-supporting-text">Pending Offline Queue</div>
              <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                {tracker.pendingOfflineCount > 0 && <WifiOff size={14} color="var(--color-status-warning)" />}
                <span>{tracker.pendingOfflineCount} record(s)</span>
              </div>
            </div>
          </div>

          {tracker.lastPosition && (
            <div className="tc-supporting-text" style={{ fontSize: '12.5px' }}>
              Coordinates: {tracker.lastPosition.latitude.toFixed(5)}, {tracker.lastPosition.longitude.toFixed(5)}
              {tracker.lastPosition.headingDeg !== null ? ` • Heading: ${tracker.lastPosition.headingDeg}°` : ''}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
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
        </div>
      </Card>
    </div>
  );
};

export default GPSSharing;
