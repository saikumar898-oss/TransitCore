import React from 'react';
import { Phone, UserCheck } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, StatusBadge } from '../../components/data-display';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_ROUTES, DEMO_USERS, DEMO_VEHICLES } from '../../data/demoData';

export const AssignedVehicle: React.FC = () => {
  const { bus07Inspection, maintenanceRecords } = useDemoState();
  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const route = DEMO_ROUTES.find((r) => r.id === vehicle.routeId)!;
  const incharge = DEMO_USERS.incharge;

  const hasCritical =
    bus07Inspection.some((i) => i.mandatory && (i.status === 'critical' || i.status === 'pending')) ||
    maintenanceRecords.some((m) => m.vehicleId === vehicle.id && m.severity === 'critical' && m.status !== 'resolved');

  return (
    <ResponsiveGrid columns={2}>
      <Card
        title={`${vehicle.busNumber} — Technical Profile`}
        subtitle={vehicle.registrationNumber}
        action={
          <StatusBadge
            label={hasCritical ? 'Readiness Blocked' : 'Ready for Service'}
            tone={hasCritical ? 'danger' : 'success'}
          />
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space-4)' }}>
          <div>
            <div className="tc-supporting-text">Assigned Route</div>
            <div style={{ fontWeight: 600 }}>{route.code} — {route.name}</div>
          </div>
          <div>
            <div className="tc-supporting-text">Total Capacity</div>
            <div style={{ fontWeight: 600 }}>
              {vehicle.totalSeats} ({vehicle.studentSeats} Student / {vehicle.facultySeats} Faculty)
            </div>
          </div>
          <div>
            <div className="tc-supporting-text">Last Service Date</div>
            <div style={{ fontWeight: 600 }}>{vehicle.lastServiceDate}</div>
          </div>
          <div>
            <div className="tc-supporting-text">Next Service Due</div>
            <div style={{ fontWeight: 600 }}>{vehicle.nextServiceKm} km</div>
          </div>
        </div>
      </Card>

      <Card title="Assigned Bus Incharge" subtitle="Co-assigned onboard coordinator">
        <div
          className="tc-inline-card tc-inline-card--compact"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <UserCheck size={16} color="var(--color-primary-navy)" />
              <span>{incharge.displayName}</span>
            </div>
            <div className="tc-supporting-text">{incharge.identifier} • {incharge.department}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} className="tc-supporting-text">
            <Phone size={14} />
            <span>{incharge.phone}</span>
          </div>
        </div>
      </Card>
    </ResponsiveGrid>
  );
};

export default AssignedVehicle;
