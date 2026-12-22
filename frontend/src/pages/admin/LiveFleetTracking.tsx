import React, { useEffect, useState } from 'react';
import { Card, DataTable, DualGPSBadge, LiveBusMap, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import { isMockApiEnabled } from '../../services/apiClient';
import { gpsService, type CanonicalBusLocationDTO } from '../../services/gpsService';

export const LiveFleetTracking: React.FC = () => {
  const isMock = isMockApiEnabled();
  const { gpsRecords } = useDemoState();
  const [liveFleet, setLiveFleet] = useState<CanonicalBusLocationDTO[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isMock) return;
    let active = true;
    const load = () => {
      gpsService
        .listFleetLocations()
        .then((list) => {
          if (active) setLiveFleet(list);
        })
        .catch((err) => {
          if (active) setError(err instanceof Error ? err.message : 'Unable to load fleet GPS.');
        });
    };
    load();
    const timer = window.setInterval(load, 8000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [isMock]);

  const rows: CanonicalBusLocationDTO[] = isMock
    ? gpsRecords.map((g) => ({
        vehicleId: g.vehicleId,
        tripId: g.tripId,
        status:
          g.state === 'dual_consistent'
            ? 'DUAL_VERIFIED'
            : g.state === 'single_source'
              ? 'DRIVER_ONLY'
              : g.state === 'location_mismatch'
                ? 'GPS_MISMATCH'
                : 'OFFLINE',
        canonicalLocation: {
          latitude: g.driverStream.latitude,
          longitude: g.driverStream.longitude,
          accuracyMeters: g.driverStream.accuracyMeters,
          speedKmh: g.driverStream.speedKmh,
          headingDeg: 45,
          capturedAt: g.lastKnownTimestamp,
          source: 'driver',
        },
        driverStream: null,
        inchargeStream: null,
        haversineDistanceMeters: g.state === 'location_mismatch' ? 240 : 18,
        thresholdMeters: 100,
        routeProgressPct: 55,
        nextStopName: g.lastKnownLocationLabel,
        etaMinutes: 14,
        etaStatus: g.state === 'offline' ? 'insufficient_data' : 'available',
        deviationAlert: false,
        deviationMeters: 0,
        geofenceArrived: false,
        updatedAt: g.lastKnownTimestamp,
      }))
    : liveFleet;

  const markers = rows
    .filter((r) => r.canonicalLocation)
    .map((r) => ({
      id: r.vehicleId,
      label: DEMO_VEHICLES.find((v) => v.id === r.vehicleId)?.busNumber ?? r.vehicleId,
      latitude: r.canonicalLocation!.latitude,
      longitude: r.canonicalLocation!.longitude,
      headingDeg: r.canonicalLocation!.headingDeg,
      status: r.status,
    }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {error && <Alert variant="danger">{error}</Alert>}

      <LiveBusMap markers={markers} title={isMock ? 'Fleet Live Map (Demo)' : 'Fleet Live Canonical Map'} />

      <Card title="Fleet Location & Verification Summary" flush>
        <DataTable<CanonicalBusLocationDTO>
          data={rows}
          rowKey={(g) => g.vehicleId}
          emptyTitle="No active fleet telemetry"
          columns={[
            {
              key: 'bus',
              header: 'Vehicle',
              render: (g) => DEMO_VEHICLES.find((v) => v.id === g.vehicleId)?.busNumber ?? g.vehicleId,
            },
            {
              key: 'nextStop',
              header: 'Next Stop / Position',
              render: (g) => g.nextStopName || 'Awaiting route match',
            },
            {
              key: 'delta',
              header: 'Haversine Delta',
              render: (g) =>
                g.haversineDistanceMeters !== null ? `${g.haversineDistanceMeters}m / ${g.thresholdMeters}m` : '—',
            },
            {
              key: 'dev',
              header: 'Corridor',
              render: (g) => (
                <StatusBadge
                  label={g.deviationAlert ? 'Deviation' : 'On Route'}
                  tone={g.deviationAlert ? 'danger' : 'success'}
                />
              ),
            },
            {
              key: 'state',
              header: 'Verification State',
              render: (g) => <DualGPSBadge state={g.status} />,
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default LiveFleetTracking;
