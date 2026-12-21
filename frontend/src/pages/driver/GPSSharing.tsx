import React from 'react';
import { Navigation } from 'lucide-react';
import { Card, DualGPSBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import type { GPSTrackingState } from '../../types/domain';

export const GPSSharing: React.FC = () => {
  const { gpsRecords, setVehicleGPSState } = useDemoState();
  const gps = gpsRecords.find((g) => g.vehicleId === 'veh-07')!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="info" title="Simulated GPS Controls">
        Browser Geolocation API is not activated in this UI phase. Use the buttons below to
        simulate the four Dual GPS states across Student, Incharge, and Admin portals.
      </Alert>

      <Card
        title="Driver GPS Stream (Bus 07)"
        subtitle={gps.lastKnownLocationLabel}
        action={<DualGPSBadge state={gps.state} />}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-4)' }}>
            <div>
              <div className="tc-supporting-text">Driver Stream Connectivity</div>
              <div style={{ fontWeight: 600 }}>{gps.driverStream.connectivity.toUpperCase()}</div>
            </div>
            <div>
              <div className="tc-supporting-text">Last Sample Timestamp</div>
              <div style={{ fontWeight: 600 }}>{gps.driverStream.timestamp}</div>
            </div>
            <div>
              <div className="tc-supporting-text">Reported Accuracy</div>
              <div style={{ fontWeight: 600 }}>±{gps.driverStream.accuracyMeters} m</div>
            </div>
            <div>
              <div className="tc-supporting-text">Simulated Speed</div>
              <div style={{ fontWeight: 600 }}>{gps.driverStream.speedKmh} km/h</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            {(
              [
                { state: 'dual_consistent', label: 'Both Sources Consistent' },
                { state: 'single_source', label: 'Single Source Available' },
                { state: 'location_mismatch', label: 'Location Mismatch' },
                { state: 'offline', label: 'Both Sources Offline' },
              ] as { state: GPSTrackingState; label: string }[]
            ).map((opt) => (
              <Button
                key={opt.state}
                size="sm"
                variant={gps.state === opt.state ? 'primary' : 'secondary'}
                leftIcon={<Navigation size={14} />}
                onClick={() => setVehicleGPSState('veh-07', opt.state)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default GPSSharing;
