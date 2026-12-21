import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';

export const IncidentDelayReporting: React.FC = () => {
  const { incidents, addDemoIncident } = useDemoState();
  const [type, setType] = useState<'delay' | 'traffic' | 'breakdown' | 'emergency'>('delay');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const bus07Incidents = incidents.filter((i) => i.vehicleId === 'veh-07');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addDemoIncident({
      vehicleId: 'veh-07',
      tripId: 'trip-07-am',
      routeId: 'route-04',
      type,
      severity: type === 'emergency' ? 'critical' : type === 'breakdown' ? 'high' : 'medium',
      title: title.trim(),
      description: description.trim() || 'Reported by Bus Incharge (EMP-207).',
      reportedBy: 'Incharge (EMP-207)',
    });
    setTitle('');
    setDescription('');
    setSubmitted(true);
  };

  return (
    <ResponsiveGrid columns={2}>
      <Card title="Report Delay, Breakdown or Emergency (Demo)" subtitle="Syncs directly to Admin Incident queue in local state.">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <Select
            label="Incident Type"
            value={type}
            onChange={(e) => setType(e.target.value as 'delay' | 'traffic' | 'breakdown' | 'emergency')}
            options={[
              { value: 'delay', label: 'Schedule Delay' },
              { value: 'traffic', label: 'Traffic Congestion' },
              { value: 'breakdown', label: 'Vehicle Breakdown' },
              { value: 'emergency', label: 'Emergency Preview (Simulated Only)' },
            ]}
          />
          <Input
            label="Summary"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Road diversion near Science Park"
            required
          />
          <Textarea
            label="Operational Details"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide stop, delay estimate, and passenger status..."
          />
          {submitted && <Alert variant="success">Incident logged in shared demo state.</Alert>}
          <Button type="submit" variant={type === 'emergency' ? 'danger' : 'warning'} leftIcon={<AlertTriangle size={15} />}>
            Submit Incident Report
          </Button>
        </form>
      </Card>

      <Card title="Bus 07 Incident Log">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {bus07Incidents.map((inc) => (
            <div
              key={inc.id}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 600 }}>{inc.title}</span>
                <StatusBadge
                  label={inc.status}
                  tone={inc.status === 'resolved' ? 'success' : 'warning'}
                />
              </div>
              <p className="tc-supporting-text" style={{ marginTop: '4px' }}>
                {inc.description}
              </p>
              <div className="tc-supporting-text" style={{ fontSize: '12px', marginTop: '4px' }}>
                {inc.reportedAt} • {inc.severity.toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </ResponsiveGrid>
  );
};

export default IncidentDelayReporting;
