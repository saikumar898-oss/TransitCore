import React from 'react';
import { Bus, Phone, ShieldCheck, UserCheck } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, ProgressBar, StatusBadge } from '../../components/data-display';
import { useDemoState } from '../../context/DemoStateContext';
import {
  DEMO_PASSENGERS_BUS_07,
  DEMO_ROUTES,
  DEMO_USERS,
  DEMO_VEHICLES,
} from '../../data/demoData';

export const MyBus: React.FC = () => {
  const { trips } = useDemoState();
  const student = DEMO_PASSENGERS_BUS_07[0];
  const vehicle = DEMO_VEHICLES.find((v) => v.id === student.assignedVehicleId)!;
  const route = DEMO_ROUTES.find((r) => r.id === student.assignedRouteId)!;
  const activeTrip = trips.find((t) => t.vehicleId === vehicle.id && t.shift === 'Morning')!;
  const driver = DEMO_USERS.driver;
  const incharge = DEMO_USERS.incharge;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <ResponsiveGrid columns={2}>
        <Card
          title={`${vehicle.busNumber} — Vehicle Overview`}
          subtitle={`${vehicle.registrationNumber} • ${route.code} (${route.name})`}
          action={
            <StatusBadge
              label={vehicle.readinessConfirmed ? 'Readiness Confirmed' : 'Under Maintenance'}
              tone={vehicle.readinessConfirmed ? 'success' : 'danger'}
            />
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space-3)' }}>
              <div>
                <div className="tc-supporting-text">Assigned Pickup Stop</div>
                <div style={{ fontWeight: 600 }}>{student.stopName}</div>
              </div>
              <div>
                <div className="tc-supporting-text">Last Preventive Service</div>
                <div style={{ fontWeight: 600 }}>{vehicle.lastServiceDate}</div>
              </div>
              <div>
                <div className="tc-supporting-text">Total Vehicle Capacity</div>
                <div style={{ fontWeight: 600 }}>{vehicle.totalSeats} seats</div>
              </div>
              <div>
                <div className="tc-supporting-text">Student Allocation</div>
                <div style={{ fontWeight: 600 }}>{vehicle.studentSeats} seats</div>
              </div>
            </div>

            <ProgressBar
              label={`Morning Trip Student Occupancy (${activeTrip.occupiedStudentSeats} / ${vehicle.studentSeats})`}
              value={activeTrip.occupiedStudentSeats}
              max={vehicle.studentSeats}
              tone={activeTrip.occupiedStudentSeats >= vehicle.studentSeats ? 'danger' : 'info'}
            />
          </div>
        </Card>

        <Card title="Onboard Staff & Contacts" subtitle="Assigned personnel for Bus 07">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div
              style={{
                padding: '12px',
                border: '1px solid var(--color-border-default)',
                borderRadius: 'var(--radius-control)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                  <Bus size={15} color="var(--color-primary-navy)" />
                  <span>{driver.displayName}</span>
                </div>
                <div className="tc-supporting-text">Driver • {driver.identifier}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} className="tc-supporting-text">
                <Phone size={14} />
                <span>{driver.phone}</span>
              </div>
            </div>

            <div
              style={{
                padding: '12px',
                border: '1px solid var(--color-border-default)',
                borderRadius: 'var(--radius-control)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                  <UserCheck size={15} color="var(--color-primary-navy)" />
                  <span>{incharge.displayName}</span>
                </div>
                <div className="tc-supporting-text">Bus Incharge • {incharge.identifier}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} className="tc-supporting-text">
                <Phone size={14} />
                <span>{incharge.phone}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="tc-supporting-text">
              <ShieldCheck size={15} color="var(--color-status-success)" />
              <span>Emergency Control Desk: +91 44 2250 4000</span>
            </div>
          </div>
        </Card>
      </ResponsiveGrid>
    </div>
  );
};

export default MyBus;
