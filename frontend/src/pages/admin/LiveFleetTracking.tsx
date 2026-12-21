import React from 'react';
import { Card, DataTable, DualGPSBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import type { DemoVehicleGPS } from '../../types/domain';

export const LiveFleetTracking: React.FC = () => {
  const { gpsRecords } = useDemoState();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="info" title="Simulated Fleet Telemetry">
        Displays synthetic Dual GPS verification states across campus buses. Offline vehicles display
        their last known location and timestamp without claiming live tracking.
      </Alert>

      <Card title="Fleet Location & Verification Summary" flush>
        <DataTable<DemoVehicleGPS>
          data={gpsRecords}
          rowKey={(g) => g.vehicleId}
          columns={[
            {
              key: 'bus',
              header: 'Vehicle',
              render: (g) => DEMO_VEHICLES.find((v) => v.id === g.vehicleId)?.busNumber ?? g.vehicleId,
            },
            { key: 'loc', header: 'Last Known Position', render: (g) => g.lastKnownLocationLabel },
            { key: 'time', header: 'Sample Timestamp', render: (g) => g.lastKnownTimestamp },
            {
              key: 'driver',
              header: 'Driver Source',
              render: (g) => `${g.driverStream.connectivity.toUpperCase()} (±${g.driverStream.accuracyMeters}m)`,
            },
            {
              key: 'incharge',
              header: 'Incharge Source',
              render: (g) => `${g.inchargeStream.connectivity.toUpperCase()} (±${g.inchargeStream.accuracyMeters}m)`,
            },
            {
              key: 'state',
              header: 'Verification State',
              render: (g) => <DualGPSBadge state={g.state} />,
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default LiveFleetTracking;
