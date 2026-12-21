import React from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoStop } from '../../types/domain';

export const DriverRoutesSchedule: React.FC = () => {
  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const route = DEMO_ROUTES.find((r) => r.id === vehicle.routeId)!;

  return (
    <Card
      title={`Assigned Route: ${route.code} — ${route.name}`}
      subtitle={`${route.origin} to ${route.destination} • ${route.distanceKm} km`}
      flush
    >
      <DataTable<DemoStop>
        data={route.stops}
        rowKey={(s) => s.id}
        columns={[
          { key: 'name', header: 'Stop Name', render: (s) => <span style={{ fontWeight: 500 }}>{s.name}</span> },
          { key: 'sched', header: 'Scheduled Time', render: (s) => s.scheduledTime },
          { key: 'est', header: 'Estimated Time', render: (s) => s.estimatedTime },
          {
            key: 'status',
            header: 'Trip Progress',
            render: (s) => (
              <StatusBadge
                label={s.status === 'completed' ? 'Passed' : s.status === 'next' ? 'Next' : 'Upcoming'}
                tone={s.status === 'completed' ? 'success' : s.status === 'next' ? 'info' : 'neutral'}
              />
            ),
          },
        ]}
      />
    </Card>
  );
};

export default DriverRoutesSchedule;
