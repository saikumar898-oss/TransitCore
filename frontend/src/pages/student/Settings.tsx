import React, { useState } from 'react';
import { Card } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Checkbox } from '../../components/ui';

export const StudentSettings: React.FC = () => {
  const [delayAlerts, setDelayAlerts] = useState(true);
  const [tripStartAlerts, setTripStartAlerts] = useState(true);
  const [boardingAlerts, setBoardingAlerts] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <Card title="Notification & Portal Preferences (Demo)" subtitle="Local UI preference preview">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: '520px' }}>
        <Checkbox
          label="Delay & Route Change Alerts"
          description="Receive alerts when your assigned bus is delayed or rerouted."
          checked={delayAlerts}
          onChange={(e) => {
            setDelayAlerts(e.target.checked);
            setSaved(false);
          }}
        />
        <Checkbox
          label="Morning & Evening Trip Start Notifications"
          description="Notify when Bus 07 departs the origin terminal."
          checked={tripStartAlerts}
          onChange={(e) => {
            setTripStartAlerts(e.target.checked);
            setSaved(false);
          }}
        />
        <Checkbox
          label="Boarding Confirmation Receipts"
          description="Show confirmation when Bus Incharge logs your QR attendance."
          checked={boardingAlerts}
          onChange={(e) => {
            setBoardingAlerts(e.target.checked);
            setSaved(false);
          }}
        />
        {saved && <Alert variant="success">Preferences updated locally for this session.</Alert>}
        <div>
          <Button variant="primary" onClick={() => setSaved(true)}>
            Save Preferences
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default StudentSettings;
