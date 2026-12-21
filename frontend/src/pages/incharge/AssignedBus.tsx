import React from 'react';
import { Bus, Phone } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, ProgressBar, StatusBadge } from '../../components/data-display';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_ROUTES, DEMO_USERS, DEMO_VEHICLES } from '../../data/demoData';

export const AssignedBus: React.FC = () => {
  const { trips } = useDemoState();
  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const route = DEMO_ROUTES.find((r) => r.id === vehicle.routeId)!;
  const activeTrip = trips.find((t) => t.id === 'trip-07-am')!;
  const driver = DEMO_USERS.driver;

  return (
    <ResponsiveGrid columns={2}>
      <Card
        title={`${vehicle.busNumber} — Assigned Bus`}
        subtitle={`${vehicle.registrationNumber} • ${route.code} (${route.name})`}
        action={
          <StatusBadge
            label={vehicle.readinessConfirmed ? 'Active Service' : 'Maintenance'}
            tone={vehicle.readinessConfirmed ? 'success' : 'warning'}
          />
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space-3)' }}>
            <div>
              <div className="tc-supporting-text">Total Capacity</div>
              <div style={{ fontWeight: 600 }}>{vehicle.totalSeats} seats</div>
            </div>
            <div>
              <div className="tc-supporting-text">Student / Faculty Split</div>
              <div style={{ fontWeight: 600 }}>
                {vehicle.studentSeats} Student / {vehicle.facultySeats} Faculty
              </div>
            </div>
          </div>
          <ProgressBar
            label={`Student Seats (${activeTrip.occupiedStudentSeats}/${vehicle.studentSeats})`}
            value={activeTrip.occupiedStudentSeats}
            max={vehicle.studentSeats}
            tone="info"
          />
          <ProgressBar
            label={`Faculty Seats (${activeTrip.occupiedFacultySeats}/${vehicle.facultySeats})`}
            value={activeTrip.occupiedFacultySeats}
            max={vehicle.facultySeats}
            tone="success"
          />
        </div>
      </Card>

      <Card title="Assigned Driver" subtitle="Primary operator for Bus 07">
        <div
          style={{
            padding: '12px',
            borderRadius: 'var(--radius-control)',
            border: '1px solid var(--color-border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <Bus size={16} color="var(--color-primary-navy)" />
              <span>{driver.displayName}</span>
            </div>
            <div className="tc-supporting-text">Driver ID: {driver.identifier}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} className="tc-supporting-text">
            <Phone size={14} />
            <span>{driver.phone}</span>
          </div>
        </div>
      </Card>
    </ResponsiveGrid>
  );
};

export default AssignedBus;
