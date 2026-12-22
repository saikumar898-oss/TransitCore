import React from 'react';
import { Card } from '../../components/data-display';
import { Avatar } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { DEMO_PASSENGERS_BUS_07, DEMO_ROUTES, DEMO_USERS, DEMO_VEHICLES } from '../../data/demoData';
import { isMockApiEnabled } from '../../services/apiClient';

export const StudentProfile: React.FC = () => {
  const { user: authUser } = useAuth();
  const isMock = isMockApiEnabled();
  const user = authUser ?? DEMO_USERS.student;
  const student = DEMO_PASSENGERS_BUS_07[0];
  const assignedVehicleId = user.assignedVehicleId ?? student.assignedVehicleId;
  const vehicle = DEMO_VEHICLES.find((v) => v.id === assignedVehicleId) ?? DEMO_VEHICLES[0];
  const route = DEMO_ROUTES.find((r) => r.id === (vehicle?.routeId ?? student.assignedRouteId));

  return (
    <Card
      title={isMock ? 'Student Profile (Demo)' : 'Student Profile'}
      subtitle="Institutional passenger record"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <Avatar name={user.displayName} size="lg" />
        <div>
          <div style={{ fontSize: '18px', fontWeight: 700 }}>{user.displayName}</div>
          <div className="tc-supporting-text">
            {'institutionalId' in user ? user.institutionalId : user.identifier}
            {user.department ? ` • ${user.department}` : ''}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
        <div>
          <div className="tc-supporting-text">Phone Number</div>
          <div style={{ fontWeight: 600 }}>{user.phone || 'Not provided'}</div>
        </div>
        <div>
          <div className="tc-supporting-text">Assigned Vehicle</div>
          <div style={{ fontWeight: 600 }}>
            {assignedVehicleId && vehicle ? `${vehicle.busNumber} (${vehicle.registrationNumber})` : 'Pending assignment'}
          </div>
        </div>
        <div>
          <div className="tc-supporting-text">Assigned Route</div>
          <div style={{ fontWeight: 600 }}>{route ? `${route.code} — ${route.name}` : 'Pending route'}</div>
        </div>
        <div>
          <div className="tc-supporting-text">Boarding Stop</div>
          <div style={{ fontWeight: 600 }}>{isMock ? student.stopName : 'Pending stop assignment'}</div>
        </div>
      </div>
    </Card>
  );
};

export default StudentProfile;
