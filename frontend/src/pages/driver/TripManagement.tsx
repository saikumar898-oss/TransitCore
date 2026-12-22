import React, { useCallback, useEffect, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { isMockApiEnabled } from '../../services/apiClient';
import { routeTripService, type TripDTO } from '../../services/routeTripService';

export const DriverTripManagement: React.FC = () => {
  const isMock = isMockApiEnabled();
  const { bus07Inspection, maintenanceRecords } = useDemoState();
  const [trips, setTrips] = useState<TripDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isVehicleReady =
    !bus07Inspection.some((i) => i.mandatory && (i.status === 'critical' || i.status === 'pending')) &&
    !maintenanceRecords.some((m) => m.vehicleId === 'veh-07' && m.severity === 'critical' && m.status !== 'resolved');

  const loadTrips = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await routeTripService.listTrips();
      setTrips(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load assigned trips.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  const handleStart = async (tripId: string) => {
    setBusyId(tripId);
    setError(null);
    try {
      const updated = await routeTripService.startTrip(tripId, isVehicleReady);
      setTrips((prev) => prev.map((t) => (t.tripId === tripId ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start trip.');
    } finally {
      setBusyId(null);
    }
  };

  const handleEnd = async (tripId: string) => {
    setBusyId(tripId);
    setError(null);
    try {
      const updated = await routeTripService.endTrip(tripId);
      setTrips((prev) => prev.map((t) => (t.tripId === tripId ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to end trip.');
    } finally {
      setBusyId(null);
    }
  };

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

      {error && <Alert variant="danger">{error}</Alert>}

      <Card title={isMock ? 'Daily Trip Schedule (Demo)' : 'Daily Trip Schedule'} flush>
        <DataTable<TripDTO>
          data={trips}
          rowKey={(t) => t.tripId}
          isLoading={loading}
          emptyTitle="No trips assigned"
          columns={[
            { key: 'shift', header: 'Shift', render: (t) => <span style={{ fontWeight: 600 }}>{t.shift}</span> },
            { key: 'date', header: 'Service Date', render: (t) => t.serviceDate },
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
                  {t.status === 'scheduled' && (
                    <Button
                      size="sm"
                      variant="success"
                      disabled={!isVehicleReady}
                      isLoading={busyId === t.tripId}
                      leftIcon={<Play size={14} />}
                      onClick={() => handleStart(t.tripId)}
                    >
                      Start Trip
                    </Button>
                  )}
                  {t.status === 'in_progress' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      isLoading={busyId === t.tripId}
                      leftIcon={<Square size={14} />}
                      onClick={() => handleEnd(t.tripId)}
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
