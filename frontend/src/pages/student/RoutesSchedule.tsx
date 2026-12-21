import React, { useState } from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Select } from '../../components/ui';
import { DEMO_ROUTES } from '../../data/demoData';
import type { DemoStop } from '../../types/domain';

export const StudentRoutesSchedule: React.FC = () => {
  const [selectedRouteId, setSelectedRouteId] = useState('route-04');
  const route = DEMO_ROUTES.find((r) => r.id === selectedRouteId) ?? DEMO_ROUTES[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Card
        title={`${route.code} — ${route.name}`}
        subtitle={`${route.origin} to ${route.destination} • ${route.distanceKm} km`}
        action={
          <div style={{ minWidth: '240px' }}>
            <Select
              aria-label="Select campus route"
              value={selectedRouteId}
              onChange={(e) => setSelectedRouteId(e.target.value)}
              options={DEMO_ROUTES.map((r) => ({
                value: r.id,
                label: `${r.code} — ${r.name}`,
              }))}
            />
          </div>
        }
      >
        <DataTable<DemoStop>
          data={route.stops}
          rowKey={(s) => s.id}
          columns={[
            { key: 'name', header: 'Bus Stop', render: (s) => <span style={{ fontWeight: 500 }}>{s.name}</span> },
            { key: 'sched', header: 'Scheduled Time', render: (s) => s.scheduledTime },
            { key: 'est', header: 'Estimated Time', render: (s) => s.estimatedTime },
            {
              key: 'status',
              header: 'Progress',
              render: (s) => (
                <StatusBadge
                  label={s.status === 'completed' ? 'Passed' : s.status === 'next' ? 'Next Stop' : 'Upcoming'}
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

export default StudentRoutesSchedule;
