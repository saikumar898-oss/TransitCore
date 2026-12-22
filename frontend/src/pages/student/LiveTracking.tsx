import React, { useEffect, useState } from 'react';
import { Clock, MapPin, Navigation } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, DualGPSBadge, LiveBusMap, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { useAuth } from '../../context/AuthContext';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07, DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import { isMockApiEnabled } from '../../services/apiClient';
import { gpsService, type CanonicalBusLocationDTO } from '../../services/gpsService';

export const StudentLiveTracking: React.FC = () => {
  const isMock = isMockApiEnabled();
  const { user } = useAuth();
  const { gpsRecords, trips } = useDemoState();
  const student = DEMO_PASSENGERS_BUS_07[0];
  const vehicleId = user?.assignedVehicleId || student.assignedVehicleId;
  const vehicle = DEMO_VEHICLES.find((v) => v.id === vehicleId) ?? DEMO_VEHICLES[0];
  const route = DEMO_ROUTES.find((r) => r.id === (vehicle.routeId || student.assignedRouteId)) ?? DEMO_ROUTES[0];
  const demoGps = gpsRecords.find((g) => g.vehicleId === vehicle.id) ?? gpsRecords[0];
  const trip = trips.find((t) => t.vehicleId === vehicle.id && t.shift === 'Morning') ?? trips[0];

  const [liveLoc, setLiveLoc] = useState<CanonicalBusLocationDTO | null>(null);

  useEffect(() => {
    if (isMock) return;
    return gpsService.subscribeVehicleLocation(vehicleId, setLiveLoc);
  }, [isMock, vehicleId]);

  const effectiveStatus = isMock
    ? demoGps.state === 'offline' ? 'OFFLINE' : 'DUAL_VERIFIED'
    : liveLoc?.status ?? 'OFFLINE';
  const isOfflineOrStale =
    effectiveStatus === 'OFFLINE' ||
    effectiveStatus === 'STALE_LOCATION' ||
    effectiveStatus === 'TRACKING_STOPPED';

  const mapMarkers =
    liveLoc?.canonicalLocation
      ? [
          {
            id: vehicle.id,
            label: vehicle.busNumber,
            latitude: liveLoc.canonicalLocation.latitude,
            longitude: liveLoc.canonicalLocation.longitude,
            headingDeg: liveLoc.canonicalLocation.headingDeg,
            status: liveLoc.status,
          },
        ]
      : isMock
        ? [
            {
              id: vehicle.id,
              label: vehicle.busNumber,
              latitude: demoGps.driverStream.latitude,
              longitude: demoGps.driverStream.longitude,
              headingDeg: 45,
              status: effectiveStatus,
            },
          ]
        : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert
        variant={isOfflineOrStale ? 'warning' : 'info'}
        title={isOfflineOrStale ? 'Last Known Location (Not Live)' : isMock ? 'Simulated Tracking Preview' : 'Live Canonical Bus Location'}
      >
        {isOfflineOrStale
          ? isMock
            ? `Simulated offline preview (${effectiveStatus}); no live GPS is implied.`
            : liveLoc?.canonicalLocation
              ? `Live GPS is unavailable (${effectiveStatus}). Last received position: ${new Date(liveLoc.canonicalLocation.capturedAt).toLocaleString()}.`
              : 'No live GPS location has been received for your assigned bus. No simulated coordinates are displayed.'
          : isMock
            ? 'Mock API mode is active. Connect Firebase & backend for live device GPS telemetry.'
            : `Receiving verified canonical location from ${liveLoc?.canonicalLocation?.source ?? 'onboard'} stream.`}
      </Alert>

      <LiveBusMap markers={mapMarkers} title={isMock ? `${vehicle.busNumber} • Simulated preview` : `${vehicle.busNumber} • Received GPS`} />

      <ResponsiveGrid columns={2}>
        <Card
          title={`${vehicle.busNumber} Location Status`}
          subtitle={`${route.code} • ${route.name}`}
          action={<DualGPSBadge state={effectiveStatus} />}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div className="tc-inline-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                <MapPin size={16} color="var(--color-primary-navy)" />
                <span>
                  {liveLoc?.nextStopName
                    ? `Next Stop: ${liveLoc.nextStopName}`
                    : isMock ? demoGps.lastKnownLocationLabel : 'Next stop unavailable'}
                </span>
              </div>
              <div className="tc-supporting-text" style={{ marginTop: '6px' }}>
                Last sample:{' '}
                {liveLoc?.canonicalLocation?.capturedAt
                  ? new Date(liveLoc.canonicalLocation.capturedAt).toLocaleTimeString()
                  : isMock ? demoGps.lastKnownTimestamp : 'Not received'}{' '}
                {liveLoc?.canonicalLocation
                  ? `• Accuracy: ±${liveLoc.canonicalLocation.accuracyMeters}m`
                  : isMock ? `• Accuracy: ±${demoGps.driverStream.accuracyMeters}m (simulated)` : ''}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="tc-supporting-text">
              <Navigation size={15} />
              <span>
                ETA:{' '}
                <strong>
                  {liveLoc
                    ? liveLoc.etaStatus === 'available'
                      ? `${liveLoc.etaMinutes} min`
                      : 'Insufficient movement data'
                    : isMock ? trip?.estimatedArrival ?? '—' : 'Awaiting live data'}
                </strong>
              </span>
            </div>
          </div>
        </Card>

        <Card title="Upcoming Stops" subtitle="Corridor progress along your assigned route">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {route.stops.map((stop) => (
              <div
                key={stop.id}
                className={`tc-inline-card tc-inline-card--compact${
                  stop.name === student.stopName ? ' tc-inline-card--info' : ''
                }`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <div>
                  <div style={{ fontWeight: stop.name === student.stopName ? 600 : 500 }}>{stop.name}</div>
                  <div className="tc-supporting-text" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={12} />
                    <span>{stop.estimatedTime}</span>
                  </div>
                </div>
                <StatusBadge
                  label={stop.status === 'completed' ? 'Passed' : stop.status === 'next' ? 'Next' : 'Upcoming'}
                  tone={stop.status === 'completed' ? 'success' : stop.status === 'next' ? 'info' : 'neutral'}
                />
              </div>
            ))}
          </div>
        </Card>
      </ResponsiveGrid>
    </div>
  );
};

export default StudentLiveTracking;
