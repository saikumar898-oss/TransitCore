import React from 'react';
import { Navigation } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, DualGPSBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import type { GPSTrackingState } from '../../types/domain';

export const LiveTrackingVerification: React.FC = () => {
  const { gpsRecords, setVehicleGPSState } = useDemoState();
  const gps = gpsRecords.find((g) => g.vehicleId === 'veh-07')!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert
        variant={gps.state === 'offline' ? 'warning' : 'info'}
        title={gps.state === 'offline' ? 'Both Devices Offline (Stale Location)' : 'Dual GPS Comparison (Demo)'}
      >
        {gps.state === 'offline'
          ? `No fresh location updates available. Last known position: ${gps.lastKnownLocationLabel} at ${gps.lastKnownTimestamp}.`
          : 'Compares Driver and Bus Incharge GPS streams for Bus 07 without claiming real browser geolocation.'}
      </Alert>

      <Card
        title="Bus 07 Verification State"
        subtitle={gps.lastKnownLocationLabel}
        action={<DualGPSBadge state={gps.state} />}
      >
        <ResponsiveGrid columns={2}>
          <div style={{ padding: '14px', border: '1px solid var(--color-border-default)', borderRadius: 'var(--radius-md)' }}>
            <div className="tc-supporting-text">Driver GPS Stream</div>
            <div style={{ fontWeight: 700, marginTop: '4px' }}>
              {gps.driverStream.connectivity.toUpperCase()} ({gps.driverStream.isFresh ? 'Fresh' : 'Stale'})
            </div>
            <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
              Timestamp: {gps.driverStream.timestamp} • Accuracy: ±{gps.driverStream.accuracyMeters}m
            </div>
          </div>

          <div style={{ padding: '14px', border: '1px solid var(--color-border-default)', borderRadius: 'var(--radius-md)' }}>
            <div className="tc-supporting-text">Incharge GPS Stream</div>
            <div style={{ fontWeight: 700, marginTop: '4px' }}>
              {gps.inchargeStream.connectivity.toUpperCase()} ({gps.inchargeStream.isFresh ? 'Fresh' : 'Stale'})
            </div>
            <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
              Timestamp: {gps.inchargeStream.timestamp} • Accuracy: ±{gps.inchargeStream.accuracyMeters}m
            </div>
          </div>
        </ResponsiveGrid>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          {(
            [
              { state: 'dual_consistent', label: 'Both Sources Consistent' },
              { state: 'single_source', label: 'Single Source' },
              { state: 'location_mismatch', label: 'Location Mismatch' },
              { state: 'offline', label: 'Both Offline' },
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
      </Card>
    </div>
  );
};

export default LiveTrackingVerification;
