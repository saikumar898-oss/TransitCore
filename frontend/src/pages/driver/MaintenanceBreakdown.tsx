import React, { useState } from 'react';
import { AlertTriangle, Wrench } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';

export const MaintenanceBreakdown: React.FC = () => {
  const { maintenanceRecords, addDemoMaintenance, addDemoIncident } = useDemoState();
  const [reportType, setReportType] = useState<'maintenance' | 'breakdown' | 'emergency'>('maintenance');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const bus07Records = maintenanceRecords.filter((m) => m.vehicleId === 'veh-07');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (reportType === 'maintenance') {
      addDemoMaintenance({
        vehicleId: 'veh-07',
        title: title.trim(),
        severity: 'moderate',
        reportedBy: 'Driver (DRV-107)',
      });
      setNotice('Maintenance issue logged in shared demo state (visible in Admin Maintenance).');
    } else {
      addDemoIncident({
        vehicleId: 'veh-07',
        tripId: 'trip-07-am',
        routeId: 'route-04',
        type: reportType,
        severity: reportType === 'emergency' ? 'critical' : 'high',
        title: title.trim(),
        description: notes.trim() || 'Submitted from Driver Maintenance & Breakdown page.',
        reportedBy: 'Driver (DRV-107)',
      });
      setNotice(
        reportType === 'emergency'
          ? 'Emergency preview logged locally. No real emergency alert was transmitted.'
          : 'Breakdown report logged in shared demo state (visible in Admin Incidents).'
      );
    }

    setTitle('');
    setNotes('');
  };

  return (
    <ResponsiveGrid columns={2}>
      <Card
        title="Report Maintenance, Breakdown or Emergency (Preview)"
        subtitle="Intended for stationary use. Emergency preview does not transmit real alerts."
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <Select
            label="Report Type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value as 'maintenance' | 'breakdown' | 'emergency')}
            options={[
              { value: 'maintenance', label: 'Technical / Maintenance Issue' },
              { value: 'breakdown', label: 'Vehicle Breakdown Report' },
              { value: 'emergency', label: 'Emergency Preview (Simulated Only)' },
            ]}
          />
          <Input
            label="Issue Summary"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Rear suspension noise on speed bumps"
            required
          />
          <Textarea
            label="Details"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe symptoms and current location..."
          />
          {notice && <Alert variant={reportType === 'emergency' ? 'warning' : 'success'}>{notice}</Alert>}
          <Button
            type="submit"
            variant={reportType === 'emergency' ? 'danger' : 'primary'}
            leftIcon={reportType === 'emergency' ? <AlertTriangle size={16} /> : <Wrench size={16} />}
          >
            Submit Report
          </Button>
        </form>
      </Card>

      <Card title="Bus 07 Maintenance History (Demo)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {bus07Records.map((rec) => (
            <div
              key={rec.id}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border-default)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{rec.title}</div>
                <div className="tc-supporting-text">
                  {rec.reportedBy} • {rec.reportedAt}
                </div>
              </div>
              <StatusBadge
                label={rec.status}
                tone={rec.severity === 'critical' ? 'danger' : 'warning'}
              />
            </div>
          ))}
        </div>
      </Card>
    </ResponsiveGrid>
  );
};

export default MaintenanceBreakdown;
