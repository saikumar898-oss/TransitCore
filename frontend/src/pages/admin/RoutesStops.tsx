import React, { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Card, DataTable } from '../../components/data-display';
import { Alert, Modal } from '../../components/feedback';
import { Button, Input, Select } from '../../components/ui';
import { isMockApiEnabled } from '../../services/apiClient';
import { routeTripService, type RouteDTO, type RouteStopDTO } from '../../services/routeTripService';

export const RoutesStops: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [routes, setRoutes] = useState<RouteDTO[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: '',
    name: '',
    origin: '',
    destination: 'AITAM Campus',
    distanceKm: '15',
    estimatedDurationMin: '30',
    stopsText: 'Tekkali RTC Complex, K. Kotturu Junction, AITAM Campus',
  });

  const loadRoutes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await routeTripService.listRoutes();
      setRoutes(list);
      if (list.length > 0) {
        setSelectedRouteId((prev) => prev || list[0].routeId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load routes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoutes();
  }, [loadRoutes]);

  const route = routes.find((r) => r.routeId === selectedRouteId) ?? routes[0];

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      const stopNames = form.stopsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const stops: RouteStopDTO[] = stopNames.map((name, idx) => ({
        id: `stop-${idx + 1}`,
        name,
        order: idx + 1,
        distanceKmFromStart: Math.round((Number(form.distanceKm) / Math.max(1, stopNames.length - 1)) * idx),
        scheduledArrivalOffsetMin: idx * 10,
        lat: 18.56,
        lng: 84.2,
      }));
      const created = await routeTripService.createRoute({
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        corridor: form.name.trim(),
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        distanceKm: Number(form.distanceKm),
        estimatedDurationMin: Number(form.estimatedDurationMin),
        stops,
      });
      setRoutes((prev) => [...prev, created]);
      setSelectedRouteId(created.routeId);
      setShowCreate(false);
      setForm({
        code: '',
        name: '',
        origin: '',
        destination: 'AITAM Campus',
        distanceKm: '15',
        estimatedDurationMin: '30',
        stopsText: 'Tekkali RTC Complex, K. Kotturu Junction, AITAM Campus',
      });
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create route.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Card
        title={
          route
            ? `Route ${route.code} — ${route.name}${isMock ? ' (Demo)' : ''}`
            : isMock
              ? 'Routes & Stops (Demo)'
              : 'Routes & Stops'
        }
        subtitle={
          route
            ? `${route.origin} → ${route.destination} (${route.distanceKm} km • ${route.estimatedDurationMin} min)`
            : 'Configure AITAM bus corridors and ordered stops'
        }
        action={
          <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
            {routes.length > 0 && (
              <div style={{ minWidth: '220px' }}>
                <Select
                  aria-label="Select route"
                  value={route?.routeId ?? ''}
                  onChange={(e) => setSelectedRouteId(e.target.value)}
                  options={routes.map((r) => ({ value: r.routeId, label: `${r.code} — ${r.name}` }))}
                />
              </div>
            )}
            <Button variant="primary" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowCreate(true)}>
              Add Route
            </Button>
          </div>
        }
      >
        {error && (
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <Alert variant="danger">{error}</Alert>
          </div>
        )}

        <DataTable<RouteStopDTO>
          data={route?.stops ?? []}
          rowKey={(s) => s.id}
          isLoading={loading}
          emptyTitle="No stops configured"
          emptyDescription="Select a route or add a new AITAM corridor."
          columns={[
            { key: 'order', header: '#', render: (s) => s.order, width: '60px' },
            { key: 'name', header: 'Stop Name', render: (s) => <span style={{ fontWeight: 600 }}>{s.name}</span> },
            { key: 'dist', header: 'Distance', render: (s) => `${s.distanceKmFromStart} km` },
            { key: 'offset', header: 'Offset', render: (s) => `+${s.scheduledArrivalOffsetMin} min` },
          ]}
        />
      </Card>

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Add AITAM Route Corridor"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setShowCreate(false)} disabled={creating}>
              Cancel
            </Button>
            <Button type="submit" form="create-route-form" variant="primary" isLoading={creating}>
              Save Route
            </Button>
          </div>
        }
      >
        <form id="create-route-form" onSubmit={handleCreateRoute} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {createError && <Alert variant="danger">{createError}</Alert>}
          <Input
            label="Route Code"
            required
            placeholder="e.g. R001"
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
          />
          <Input
            label="Route Name"
            required
            placeholder="e.g. Tekkali to AITAM"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Input
            label="Origin"
            required
            placeholder="e.g. Tekkali RTC Complex"
            value={form.origin}
            onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
          />
          <Input
            label="Destination"
            required
            value={form.destination}
            onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
            <Input
              label="Distance (km)"
              type="number"
              required
              min={1}
              value={form.distanceKm}
              onChange={(e) => setForm((f) => ({ ...f, distanceKm: e.target.value }))}
            />
            <Input
              label="Est. Duration (min)"
              type="number"
              required
              min={1}
              value={form.estimatedDurationMin}
              onChange={(e) => setForm((f) => ({ ...f, estimatedDurationMin: e.target.value }))}
            />
          </div>
          <Input
            label="Ordered Stops (comma-separated)"
            required
            value={form.stopsText}
            onChange={(e) => setForm((f) => ({ ...f, stopsText: e.target.value }))}
          />
        </form>
      </Modal>
    </>
  );
};

export default RoutesStops;
