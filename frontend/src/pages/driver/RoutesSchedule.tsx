import React, { useEffect, useState } from 'react';
import { Card, DataTable } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { isMockApiEnabled } from '../../services/apiClient';
import { routeTripService, type RouteDTO, type RouteStopDTO } from '../../services/routeTripService';

export const DriverRoutesSchedule: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [route, setRoute] = useState<RouteDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([routeTripService.listAssignments(), routeTripService.listRoutes()])
      .then(([assignments, routes]) => {
        if (!active) return;
        const assignedRouteId = assignments[0]?.routeId;
        const found = routes.find((r) => r.routeId === assignedRouteId) ?? routes[0] ?? null;
        setRoute(found);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load assigned route.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card
      title={
        route
          ? `Assigned Route: ${route.code} — ${route.name}${isMock ? ' (Demo)' : ''}`
          : 'Assigned Route'
      }
      subtitle={route ? `${route.origin} to ${route.destination} • ${route.distanceKm} km` : 'Route schedule'}
      flush={!error}
    >
      {error && (
        <div style={{ padding: 'var(--space-4)' }}>
          <Alert variant="danger">{error}</Alert>
        </div>
      )}
      <DataTable<RouteStopDTO>
        data={route?.stops ?? []}
        rowKey={(s) => s.id}
        isLoading={loading}
        emptyTitle="No assigned route found"
        columns={[
          { key: 'order', header: '#', render: (s) => s.order, width: '60px' },
          { key: 'name', header: 'Stop Name', render: (s) => <span style={{ fontWeight: 500 }}>{s.name}</span> },
          { key: 'dist', header: 'Distance', render: (s) => `${s.distanceKmFromStart} km` },
          { key: 'offset', header: 'Schedule Offset', render: (s) => `+${s.scheduledArrivalOffsetMin} min` },
        ]}
      />
    </Card>
  );
};

export default DriverRoutesSchedule;
