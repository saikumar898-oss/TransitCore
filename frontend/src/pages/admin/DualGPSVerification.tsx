import React, { useEffect, useState } from 'react';
import { Card, DataTable, DualGPSBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { DEMO_VEHICLES } from '../../data/demoData';
import { isMockApiEnabled } from '../../services/apiClient';
import { gpsService, type CanonicalBusLocationDTO } from '../../services/gpsService';
import { useDemoState } from '../../context/DemoStateContext';

export const DualGPSVerification: React.FC = () => {
  const isMock = isMockApiEnabled();
  const { gpsRecords } = useDemoState();
  const [liveFleet, setLiveFleet] = useState<CanonicalBusLocationDTO[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isMock) return;
    let active = true;
    gpsService
      .listFleetLocations()
      .then((list) => {
        if (active) setLiveFleet(list);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load GPS verification records.');
      });
    return () => {
      active = false;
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
        canonicalLocation: null,
        driverStream: {
          uid: 'drv',
          role: 'driver',
          vehicleId: g.vehicleId,
          tripId: g.tripId,
          latitude: g.driverStream.latitude,
          longitude: g.driverStream.longitude,
          accuracyMeters: g.driverStream.accuracyMeters,
          speedKmh: g.driverStream.speedKmh,
          headingDeg: 0,
          capturedAt: g.driverStream.timestamp,
          serverReceivedAt: g.driverStream.timestamp,
        },
        inchargeStream: {
          uid: 'inc',
          role: 'incharge',
          vehicleId: g.vehicleId,
          tripId: g.tripId,
          latitude: g.inchargeStream.latitude,
          longitude: g.inchargeStream.longitude,
          accuracyMeters: g.inchargeStream.accuracyMeters,
          speedKmh: g.inchargeStream.speedKmh,
          headingDeg: 0,
          capturedAt: g.inchargeStream.timestamp,
          serverReceivedAt: g.inchargeStream.timestamp,
        },
        haversineDistanceMeters: g.state === 'location_mismatch' ? 240 : 18,
        thresholdMeters: 100,
        routeProgressPct: 50,
        nextStopName: g.lastKnownLocationLabel,
        etaMinutes: null,
        etaStatus: 'insufficient_data',
        deviationAlert: false,
        deviationMeters: 0,
        geofenceArrived: false,
        updatedAt: g.lastKnownTimestamp,
      }))
    : liveFleet;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card
        title={isMock ? 'Dual GPS Verification Audit (Demo)' : 'Dual GPS Verification Audit'}
        subtitle="Compares Driver and Bus Incharge GPS streams using Haversine distance and accuracy-aware thresholds"
        flush
      >
        <DataTable<CanonicalBusLocationDTO>
          data={rows}
          rowKey={(g) => g.vehicleId}
          emptyTitle="No GPS streams recorded"
          columns={[
            {
              key: 'bus',
              header: 'Vehicle',
              render: (g) => DEMO_VEHICLES.find((v) => v.id === g.vehicleId)?.busNumber ?? g.vehicleId,
            },
            {
              key: 'driver',
              header: 'Driver Stream',
              render: (g) =>
                g.driverStream
                  ? `±${g.driverStream.accuracyMeters}m (${g.driverStream.capturedAt})`
                  : 'No sample',
            },
            {
              key: 'incharge',
              header: 'Incharge Stream',
              render: (g) =>
                g.inchargeStream
                  ? `±${g.inchargeStream.accuracyMeters}m (${g.inchargeStream.capturedAt})`
                  : 'No sample',
            },
            {
              key: 'delta',
              header: 'Delta / Threshold',
              render: (g) =>
                g.haversineDistanceMeters !== null
                  ? `${g.haversineDistanceMeters}m / ${g.thresholdMeters}m`
                  : '—',
            },
            {
              key: 'state',
              header: 'Verification',
              render: (g) => <DualGPSBadge state={g.status} />,
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default DualGPSVerification;
