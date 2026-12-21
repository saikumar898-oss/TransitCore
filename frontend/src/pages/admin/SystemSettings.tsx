import React, { useState } from 'react';
import { Card } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Checkbox, Input } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';

export const SystemSettings: React.FC = () => {
  const { systemSettings, updateSystemSettings } = useDemoState();
  const [mismatchMeters, setMismatchMeters] = useState(String(systemSettings.gpsMismatchThresholdMeters));
  const [staleSeconds, setStaleSeconds] = useState(String(systemSettings.gpsStaleTimeoutSeconds));
  const [enforceGate, setEnforceGate] = useState(systemSettings.enforcePreTripInspectionGate);
  const [allowManual, setAllowManual] = useState(systemSettings.allowManualAttendanceFallback);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemSettings({
      gpsMismatchThresholdMeters: Number(mismatchMeters) || 250,
      gpsStaleTimeoutSeconds: Number(staleSeconds) || 90,
      enforcePreTripInspectionGate: enforceGate,
      allowManualAttendanceFallback: allowManual,
    });
    setSaved(true);
  };

  return (
    <Card title="System Operational Settings (Demo)" subtitle="Configure Dual GPS thresholds and safety policies in local state.">
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: '520px' }}>
        <Input
          label="Dual GPS Mismatch Threshold (meters)"
          type="number"
          value={mismatchMeters}
          onChange={(e) => {
            setMismatchMeters(e.target.value);
            setSaved(false);
          }}
        />
        <Input
          label="GPS Freshness Timeout (seconds)"
          type="number"
          value={staleSeconds}
          onChange={(e) => {
            setStaleSeconds(e.target.value);
            setSaved(false);
          }}
        />
        <Checkbox
          label="Enforce Pre-Trip Inspection Safety Gate"
          description="Block trip start when mandatory inspection checks or critical maintenance items fail."
          checked={enforceGate}
          onChange={(e) => {
            setEnforceGate(e.target.checked);
            setSaved(false);
          }}
        />
        <Checkbox
          label="Allow Manual Attendance Fallback"
          description="Permit Bus Incharge to log audited manual boarding when QR scanning is unavailable."
          checked={allowManual}
          onChange={(e) => {
            setAllowManual(e.target.checked);
            setSaved(false);
          }}
        />
        {saved && <Alert variant="success">System settings updated in local demonstration state.</Alert>}
        <div>
          <Button type="submit" variant="primary">
            Save Configuration
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default SystemSettings;
