import React, { useEffect, useState } from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { isMockApiEnabled } from '../../services/apiClient';
import {
  routeTripService,
  type RouteDTO,
  type RouteStopDTO,
  type TripDTO,
} from '../../services/routeTripService';

export const InchargeTripManagement: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [trips, setTrips] = useState<TripDTO[]>([]);
  const [route, setRoute] = useState<RouteDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([routeTripService.listTrips(), routeTripService.listRoutes()])
      .then(([tripList, routeList]) => {
        if (!active) return;
        setTrips(tripList);
        const targetRouteId = tripList[0]?.routeId;
        setRoute(routeList.find((r) => r.routeId === targetRouteId) ?? routeList[0] ?? null);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load trip data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card title={isMock ? 'Assigned Bus Daily Trips (Demo)' : 'Assigned Bus Daily Trips'} flush>
        <DataTable<TripDTO>
          data={trips}
          rowKey={(t) => t.tripId}
          isLoading={loading}
          emptyTitle="No trips assigned"
          columns={[
            { key: 'shift', header: 'Shift', render: (t) => <span style={{ fontWeight: 600 }}>{t.shift}</span> },
            { key: 'date', header: 'Service Date', render: (t) => t.serviceDate },
            { key: 'stop', header: 'Current Stop #', render: (t) => t.currentStopOrder },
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
          ]}
        />
      </Card>

      <Card title={route ? `Stop Progress — ${route.code} (${route.name})` : 'Stop Progress'} flush>
        <DataTable<RouteStopDTO>
          data={route?.stops ?? []}
          rowKey={(s) => s.id}
          isLoading={loading}
          emptyTitle="No stops available"
          columns={[
            { key: 'order', header: '#', render: (s) => s.order, width: '60px' },
            { key: 'name', header: 'Stop', render: (s) => s.name },
            { key: 'dist', header: 'Distance', render: (s) => `${s.distanceKmFromStart} km` },
            { key: 'offset', header: 'Schedule Offset', render: (s) => `+${s.scheduledArrivalOffsetMin} min` },
          ]}
        />
      </Card>
    </div>
  );
};

export default InchargeTripManagement;
