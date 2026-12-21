import React from 'react';
import { Card } from '../../components/data-display';
import { Avatar } from '../../components/ui';
import { DEMO_USERS, DEMO_VEHICLES } from '../../data/demoData';

export const DriverProfile: React.FC = () => {
  const driver = DEMO_USERS.driver;
  const vehicle = DEMO_VEHICLES.find((v) => v.id === driver.assignedVehicleId)!;

  return (
    <Card title="Driver Profile (Demo)" subtitle="Institutional driver record">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <Avatar name={driver.displayName} size="lg" />
        <div>
          <div style={{ fontSize: '18px', fontWeight: 700 }}>{driver.displayName}</div>
          <div className="tc-supporting-text">Driver ID: {driver.identifier}</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
        <div>
          <div className="tc-supporting-text">Phone Number</div>
          <div style={{ fontWeight: 600 }}>{driver.phone}</div>
        </div>
        <div>
          <div className="tc-supporting-text">Assigned Vehicle</div>
          <div style={{ fontWeight: 600 }}>{vehicle.busNumber} ({vehicle.registrationNumber})</div>
        </div>
        <div>
          <div className="tc-supporting-text">Account Status</div>
          <div style={{ fontWeight: 600 }}>{driver.status.toUpperCase()}</div>
        </div>
      </div>
    </Card>
  );
};

export default DriverProfile;
