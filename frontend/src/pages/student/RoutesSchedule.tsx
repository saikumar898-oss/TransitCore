import React, { useEffect, useState } from 'react';
import { Card, DataTable } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Select } from '../../components/ui';
import { isMockApiEnabled } from '../../services/apiClient';
import { routeTripService, type RouteDTO, type RouteStopDTO } from '../../services/routeTripService';

export const StudentRoutesSchedule: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [routes, setRoutes] = useState<RouteDTO[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    routeTripService
      .listRoutes()
      .then((list) => {
        if (!active) return;
        setRoutes(list);
        if (list.length > 0) setSelectedRouteId(list[0].routeId);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load routes.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const route = routes.find((r) => r.routeId === selectedRouteId) ?? routes[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card
        title={
          route
            ? `${route.code} — ${route.name}${isMock ? ' (Demo)' : ''}`
            : isMock
              ? 'Campus Routes & Schedule (Demo)'
              : 'Campus Routes & Schedule'
        }
        subtitle={route ? `${route.origin} to ${route.destination} • ${route.distanceKm} km` : 'AITAM bus corridors'}
        action={
          routes.length > 0 ? (
            <div style={{ minWidth: '240px' }}>
              <Select
                aria-label="Select campus route"
                value={route?.routeId ?? ''}
                onChange={(e) => setSelectedRouteId(e.target.value)}
                options={routes.map((r) => ({
                  value: r.routeId,
                  label: `${r.code} — ${r.name}`,
                }))}
              />
            </div>
          ) : undefined
        }
      >
        <DataTable<RouteStopDTO>
          data={route?.stops ?? []}
          rowKey={(s) => s.id}
          isLoading={loading}
          emptyTitle="No stops available"
          columns={[
            { key: 'order', header: '#', render: (s) => s.order, width: '60px' },
            { key: 'name', header: 'Bus Stop', render: (s) => <span style={{ fontWeight: 500 }}>{s.name}</span> },
            { key: 'dist', header: 'Distance', render: (s) => `${s.distanceKmFromStart} km` },
            { key: 'offset', header: 'Schedule Offset', render: (s) => `+${s.scheduledArrivalOffsetMin} min` },
          ]}
        />
      </Card>
    </div>
  );
};

export default StudentRoutesSchedule;
