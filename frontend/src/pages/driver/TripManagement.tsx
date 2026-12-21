import React from 'react';
import { Play, Square } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import type { DemoTrip } from '../../types/domain';

export const DriverTripManagement: React.FC = () => {
  const { trips, bus07Inspection, maintenanceRecords, updateTripStatus } = useDemoState();
  const driverTrips = trips.filter((t) => t.vehicleId === 'veh-07');

  const isVehicleReady =
    !bus07Inspection.some((i) => i.mandatory && (i.status === 'critical' || i.status === 'pending')) &&
    !maintenanceRecords.some((m) => m.vehicleId === 'veh-07' && m.severity === 'critical' && m.status !== 'resolved');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="warning" title="Stationary Trip Controls">
        Start and End Trip controls are intended strictly for stationary vehicle conditions.
      </Alert>

      {!isVehicleReady && (
        <Alert variant="danger" title="Dispatch Gate Blocked">
          Trip start is blocked until all mandatory pre-trip inspection items pass and critical maintenance issues are resolved.
        </Alert>
      )}

      <Card title="Daily Trip Schedule (Bus 07)" flush>
        <DataTable<DemoTrip>
          data={driverTrips}
          rowKey={(t) => t.id}
          columns={[
            { key: 'shift', header: 'Shift', render: (t) => <span style={{ fontWeight: 600 }}>{t.shift}</span> },
            { key: 'dep', header: 'Departure', render: (t) => t.scheduledDeparture },
            { key: 'arr', header: 'Arrival (Est.)', render: (t) => `${t.scheduledArrival} (${t.estimatedArrival})` },
            {
              key: 'status',
              header: 'Status',
              render: (t) => (
                <StatusBadge
                  label={t.status.replace('_', ' ')}
                  tone={t.status === 'in_progress' ? 'success' : t.status === 'completed' ? 'neutral' : 'info'}
                />
              ),
            },
            {
              key: 'actions',
              header: 'Stationary Actions',
              render: (t) => (
                <div style={{ display: 'flex', gap: '8px' }}>
                  {t.status !== 'in_progress' && t.status !== 'completed' && (
                    <Button
                      size="sm"
                      variant="success"
                      disabled={!isVehicleReady}
                      leftIcon={<Play size={14} />}
                      onClick={() => updateTripStatus(t.id, 'in_progress')}
                    >
                      Start Trip
                    </Button>
                  )}
                  {t.status === 'in_progress' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<Square size={14} />}
                      onClick={() => updateTripStatus(t.id, 'completed')}
                    >
                      End Trip
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default DriverTripManagement;
