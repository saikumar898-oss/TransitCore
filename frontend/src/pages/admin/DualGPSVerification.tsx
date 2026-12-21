import React from 'react';
import { Card, DataTable, DualGPSBadge } from '../../components/data-display';
import { Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import type { DemoVehicleGPS, GPSTrackingState } from '../../types/domain';

export const DualGPSVerification: React.FC = () => {
  const { gpsRecords, setVehicleGPSState } = useDemoState();

  return (
    <Card
      title="Dual GPS Verification Audit (Demo)"
      subtitle="Compare Driver vs. Bus Incharge GPS streams and test all four verification states."
      flush
    >
      <DataTable<DemoVehicleGPS>
        data={gpsRecords}
        rowKey={(g) => g.vehicleId}
        columns={[
          {
            key: 'bus',
            header: 'Vehicle',
            render: (g) => DEMO_VEHICLES.find((v) => v.id === g.vehicleId)?.busNumber ?? g.vehicleId,
          },
          {
            key: 'driver',
            header: 'Driver Stream',
            render: (g) => (
              <div>
                <div>{g.driverStream.isFresh ? 'Fresh' : 'Stale'} • {g.driverStream.connectivity}</div>
                <div className="tc-supporting-text">{g.driverStream.timestamp} (±{g.driverStream.accuracyMeters}m)</div>
              </div>
            ),
          },
          {
            key: 'incharge',
            header: 'Incharge Stream',
            render: (g) => (
              <div>
                <div>{g.inchargeStream.isFresh ? 'Fresh' : 'Stale'} • {g.inchargeStream.connectivity}</div>
                <div className="tc-supporting-text">{g.inchargeStream.timestamp} (±{g.inchargeStream.accuracyMeters}m)</div>
              </div>
            ),
          },
          {
            key: 'state',
            header: 'Verification',
            render: (g) => <DualGPSBadge state={g.state} />,
          },
          {
            key: 'sim',
            header: 'Simulate State',
            render: (g) => (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {(
                  [
                    { s: 'dual_consistent', l: 'Dual' },
                    { s: 'single_source', l: 'Single' },
                    { s: 'location_mismatch', l: 'Mismatch' },
                    { s: 'offline', l: 'Offline' },
                  ] as { s: GPSTrackingState; l: string }[]
                ).map((opt) => (
                  <Button
                    key={opt.s}
                    size="sm"
                    variant={g.state === opt.s ? 'primary' : 'secondary'}
                    onClick={() => setVehicleGPSState(g.vehicleId, opt.s)}
                  >
                    {opt.l}
                  </Button>
                ))}
              </div>
            ),
          },
        ]}
      />
    </Card>
  );
};

export default DualGPSVerification;
