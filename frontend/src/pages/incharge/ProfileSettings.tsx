import React, { useState } from 'react';
import { Card } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Avatar, Button, Checkbox } from '../../components/ui';
import { DEMO_USERS, DEMO_VEHICLES } from '../../data/demoData';

export const ProfileSettings: React.FC = () => {
  const incharge = DEMO_USERS.incharge;
  const vehicle = DEMO_VEHICLES.find((v) => v.id === incharge.assignedVehicleId)!;
  const [capacityAlerts, setCapacityAlerts] = useState(true);
  const [autoQueueOffline, setAutoQueueOffline] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Card title="Bus Incharge Profile (Demo)" subtitle="Staff assignment details">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>
          <Avatar name={incharge.displayName} size="lg" />
          <div>
            <div style={{ fontSize: '18px', fontWeight: 700 }}>{incharge.displayName}</div>
            <div className="tc-supporting-text">
              {incharge.identifier} • {incharge.department}
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
          <div>
            <div className="tc-supporting-text">Phone Number</div>
            <div style={{ fontWeight: 600 }}>{incharge.phone}</div>
          </div>
          <div>
            <div className="tc-supporting-text">Assigned Vehicle</div>
            <div style={{ fontWeight: 600 }}>{vehicle.busNumber} ({vehicle.registrationNumber})</div>
          </div>
        </div>
      </Card>

      <Card title="Incharge Workspace Preferences (Demo)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: '520px' }}>
          <Checkbox
            label="Full Seat Capacity Warnings"
            description="Display immediate alert when student or faculty seat pools reach 100%."
            checked={capacityAlerts}
            onChange={(e) => {
              setCapacityAlerts(e.target.checked);
              setSaved(false);
            }}
          />
          <Checkbox
            label="Auto-queue Attendance When Offline"
            description="Automatically store scanned records locally during connectivity drops."
            checked={autoQueueOffline}
            onChange={(e) => {
              setAutoQueueOffline(e.target.checked);
              setSaved(false);
            }}
          />
          {saved && <Alert variant="success">Preferences updated locally.</Alert>}
          <div>
            <Button variant="primary" onClick={() => setSaved(true)}>
              Save Preferences
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProfileSettings;
