import React from 'react';
import { Card } from '../../components/data-display';
import { Avatar } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { DEMO_USERS, DEMO_VEHICLES } from '../../data/demoData';
import { isMockApiEnabled } from '../../services/apiClient';

export const DriverProfile: React.FC = () => {
  const { user: authUser } = useAuth();
  const isMock = isMockApiEnabled();
  const driver = authUser ?? DEMO_USERS.driver;
  const vehicle = DEMO_VEHICLES.find((v) => v.id === driver.assignedVehicleId);

  return (
    <Card
      title={isMock ? 'Driver Profile (Demo)' : 'Driver Profile'}
      subtitle="Institutional driver record"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <Avatar name={driver.displayName} size="lg" />
        <div>
          <div style={{ fontSize: '18px', fontWeight: 700 }}>{driver.displayName}</div>
          <div className="tc-supporting-text">
            Driver ID: {'institutionalId' in driver ? driver.institutionalId : driver.identifier}
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
        <div>
          <div className="tc-supporting-text">Phone Number</div>
          <div style={{ fontWeight: 600 }}>{driver.phone || 'Not provided'}</div>
        </div>
        <div>
          <div className="tc-supporting-text">Assigned Vehicle</div>
          <div style={{ fontWeight: 600 }}>
            {vehicle ? `${vehicle.busNumber} (${vehicle.registrationNumber})` : driver.assignedVehicleId || 'Unassigned'}
          </div>
        </div>
        <div>
          <div className="tc-supporting-text">Account Status</div>
          <div style={{ fontWeight: 600 }}>{(driver.status ?? 'active').toUpperCase()}</div>
        </div>
      </div>
    </Card>
  );
};

export default DriverProfile;
