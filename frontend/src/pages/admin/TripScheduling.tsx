import React from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoTrip } from '../../types/domain';

export const TripScheduling: React.FC = () => {
  const { trips } = useDemoState();

  return (
    <Card title="Daily Trip Scheduling (Demo)" subtitle="Assigned vehicles, routes, shifts, and live trip statuses" flush>
      <DataTable<DemoTrip>
        data={trips}
        rowKey={(t) => t.id}
        columns={[
          {
            key: 'vehicle',
            header: 'Vehicle',
            render: (t) => DEMO_VEHICLES.find((v) => v.id === t.vehicleId)?.busNumber ?? t.vehicleId,
          },
          {
            key: 'route',
            header: 'Route',
            render: (t) => {
              const r = DEMO_ROUTES.find((item) => item.id === t.routeId);
              return r ? `${r.code} — ${r.name}` : t.routeId;
            },
          },
          { key: 'shift', header: 'Shift', render: (t) => t.shift },
          { key: 'window', header: 'Schedule', render: (t) => `${t.scheduledDeparture} – ${t.scheduledArrival}` },
          { key: 'eta', header: 'Est. Arrival', render: (t) => t.estimatedArrival },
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
  );
};

export default TripScheduling;
