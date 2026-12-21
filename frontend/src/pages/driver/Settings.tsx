import React, { useState } from 'react';
import { Card } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Checkbox } from '../../components/ui';

export const DriverSettings: React.FC = () => {
  const [autoGpsOnTripStart, setAutoGpsOnTripStart] = useState(true);
  const [maintenanceReminders, setMaintenanceReminders] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <Card title="Driver Portal Settings (Demo)" subtitle="Stationary configuration preferences">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: '520px' }}>
        <Checkbox
          label="Auto-enable GPS sharing when trip starts"
          description="Foreground browser geolocation will activate automatically upon trip start once integrated."
          checked={autoGpsOnTripStart}
          onChange={(e) => {
            setAutoGpsOnTripStart(e.target.checked);
            setSaved(false);
          }}
        />
        <Checkbox
          label="Preventive Maintenance Alerts"
          description="Receive reminders before scheduled service mileage thresholds."
          checked={maintenanceReminders}
          onChange={(e) => {
            setMaintenanceReminders(e.target.checked);
            setSaved(false);
          }}
        />
        {saved && <Alert variant="success">Driver preferences updated locally.</Alert>}
        <div>
          <Button variant="primary" onClick={() => setSaved(true)}>
            Save Preferences
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default DriverSettings;
