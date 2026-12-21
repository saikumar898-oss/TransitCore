import React from 'react';
import { Card } from '../../components/data-display';
import { Avatar } from '../../components/ui';
import { DEMO_PASSENGERS_BUS_07, DEMO_ROUTES, DEMO_USERS, DEMO_VEHICLES } from '../../data/demoData';

export const StudentProfile: React.FC = () => {
  const user = DEMO_USERS.student;
  const student = DEMO_PASSENGERS_BUS_07[0];
  const vehicle = DEMO_VEHICLES.find((v) => v.id === student.assignedVehicleId)!;
  const route = DEMO_ROUTES.find((r) => r.id === student.assignedRouteId)!;

  return (
    <Card title="Student Profile (Demo)" subtitle="Institutional passenger record">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <Avatar name={user.displayName} size="lg" />
        <div>
          <div style={{ fontSize: '18px', fontWeight: 700 }}>{user.displayName}</div>
          <div className="tc-supporting-text">
            {user.identifier} • {user.department}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
        <div>
          <div className="tc-supporting-text">Phone Number</div>
          <div style={{ fontWeight: 600 }}>{user.phone}</div>
        </div>
        <div>
          <div className="tc-supporting-text">Assigned Vehicle</div>
          <div style={{ fontWeight: 600 }}>{vehicle.busNumber} ({vehicle.registrationNumber})</div>
        </div>
        <div>
          <div className="tc-supporting-text">Assigned Route</div>
          <div style={{ fontWeight: 600 }}>{route.code} — {route.name}</div>
        </div>
        <div>
          <div className="tc-supporting-text">Boarding Stop</div>
          <div style={{ fontWeight: 600 }}>{student.stopName}</div>
        </div>
      </div>
    </Card>
  );
};

export default StudentProfile;
