import React from 'react';
import { Clock, MapPin, Navigation } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, DualGPSBadge, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07, DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';

export const StudentLiveTracking: React.FC = () => {
  const { gpsRecords, trips } = useDemoState();
  const student = DEMO_PASSENGERS_BUS_07[0];
  const vehicle = DEMO_VEHICLES.find((v) => v.id === student.assignedVehicleId)!;
  const route = DEMO_ROUTES.find((r) => r.id === student.assignedRouteId)!;
  const gps = gpsRecords.find((g) => g.vehicleId === vehicle.id)!;
  const trip = trips.find((t) => t.vehicleId === vehicle.id && t.shift === 'Morning')!;
  const isOffline = gps.state === 'offline';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert
        variant={isOffline ? 'warning' : 'info'}
        title={isOffline ? 'Last Known Location (Devices Offline)' : 'Simulated Tracking Notice'}
      >
        {isOffline
          ? `Both onboard GPS devices are currently offline. Showing last known location recorded at ${gps.lastKnownTimestamp}.`
          : 'Displaying shared demonstration GPS state for Bus 07. Not real-time hardware telemetry.'}
      </Alert>

      <ResponsiveGrid columns={2}>
        <Card
          title={`${vehicle.busNumber} Location Status`}
          subtitle={`${route.code} • ${route.name}`}
          action={<DualGPSBadge state={gps.state} />}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div
              style={{
                padding: 'var(--space-4)',
                backgroundColor: 'var(--color-dashboard-bg)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                <MapPin size={16} color="var(--color-primary-navy)" />
                <span>{gps.lastKnownLocationLabel}</span>
              </div>
              <div className="tc-supporting-text" style={{ marginTop: '6px' }}>
                Last sample timestamp: {gps.lastKnownTimestamp} • Reported accuracy: ±
                {gps.driverStream.accuracyMeters}m
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space-3)' }}>
              <div style={{ padding: '10px', border: '1px solid var(--color-border-subtle)', borderRadius: 'var(--radius-control)' }}>
                <div className="tc-supporting-text">Driver Source</div>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>
                  {gps.driverStream.connectivity === 'online' ? 'Online' : 'Offline'}
                </div>
                <div className="tc-supporting-text">{gps.driverStream.timestamp}</div>
              </div>
              <div style={{ padding: '10px', border: '1px solid var(--color-border-subtle)', borderRadius: 'var(--radius-control)' }}>
                <div className="tc-supporting-text">Incharge Source</div>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>
                  {gps.inchargeStream.connectivity === 'online' ? 'Online' : 'Offline'}
                </div>
                <div className="tc-supporting-text">{gps.inchargeStream.timestamp}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="tc-supporting-text">
              <Navigation size={15} />
              <span>
                Trip ETA to Campus: <strong>{trip.estimatedArrival}</strong>
              </span>
            </div>
          </div>
        </Card>

        <Card title="Upcoming Stops & ETA" subtitle="Stop-by-stop progress along your route">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {route.stops.map((stop) => (
              <div
                key={stop.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-control)',
                  border: '1px solid var(--color-border-subtle)',
                  backgroundColor:
                    stop.name === student.stopName ? 'var(--color-soft-blue)' : 'var(--color-white)',
                }}
              >
                <div>
                  <div style={{ fontWeight: stop.name === student.stopName ? 600 : 500 }}>
                    {stop.name}
                  </div>
                  <div className="tc-supporting-text" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={12} />
                    <span>
                      Scheduled {stop.scheduledTime} • Est. {stop.estimatedTime}
                    </span>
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
