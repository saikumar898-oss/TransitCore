import React from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_ROUTES } from '../../data/demoData';
import type { DemoStop, DemoTrip } from '../../types/domain';

export const InchargeTripManagement: React.FC = () => {
  const { trips } = useDemoState();
  const bus07Trips = trips.filter((t) => t.vehicleId === 'veh-07');
  const route = DEMO_ROUTES.find((r) => r.id === 'route-04')!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Card title="Bus 07 Daily Trips" flush>
        <DataTable<DemoTrip>
          data={bus07Trips}
          rowKey={(t) => t.id}
          columns={[
            { key: 'shift', header: 'Shift', render: (t) => <span style={{ fontWeight: 600 }}>{t.shift}</span> },
            { key: 'dep', header: 'Departure', render: (t) => t.scheduledDeparture },
            { key: 'arr', header: 'Estimated Arrival', render: (t) => t.estimatedArrival },
            {
              key: 'occ',
              header: 'Occupancy',
              render: (t) => `${t.occupiedStudentSeats} Student / ${t.occupiedFacultySeats} Faculty`,
            },
            {
              key: 'status',
              header: 'Status',
              render: (t) => (
                <StatusBadge
                  label={t.status.replace('_', ' ')}
                  tone={t.status === 'in_progress' ? 'success' : t.status === 'delayed' ? 'warning' : 'info'}
                />
              ),
            },
          ]}
        />
      </Card>

      <Card title={`Stop Progress — ${route.code} (${route.name})`} flush>
        <DataTable<DemoStop>
          data={route.stops}
          rowKey={(s) => s.id}
          columns={[
            { key: 'name', header: 'Stop', render: (s) => s.name },
            { key: 'sched', header: 'Scheduled', render: (s) => s.scheduledTime },
            { key: 'est', header: 'Estimated', render: (s) => s.estimatedTime },
            {
              key: 'status',
              header: 'State',
              render: (s) => (
                <StatusBadge
                  label={s.status}
                  tone={s.status === 'completed' ? 'success' : s.status === 'next' ? 'info' : 'neutral'}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default InchargeTripManagement;
