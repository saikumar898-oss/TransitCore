import React, { useMemo, useState } from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Button, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import type { DemoIncident } from '../../types/domain';

export const IncidentsEmergency: React.FC = () => {
  const { incidents, updateIncidentStatus } = useDemoState();
  const [severityFilter, setSeverityFilter] = useState('all');

  const filtered = useMemo(
    () => incidents.filter((i) => severityFilter === 'all' || i.severity === severityFilter),
    [incidents, severityFilter]
  );

  return (
    <Card
      title="Incidents & Emergency Alerts (Demo)"
      subtitle="Delays, traffic disruptions, and breakdown reports submitted by Drivers and Incharges"
      action={
        <div style={{ minWidth: '180px' }}>
          <Select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Severities' },
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'critical', label: 'Critical' },
            ]}
          />
        </div>
      }
      flush
    >
      <DataTable<DemoIncident>
        data={filtered}
        rowKey={(i) => i.id}
        columns={[
          {
            key: 'bus',
            header: 'Vehicle',
            render: (i) => DEMO_VEHICLES.find((v) => v.id === i.vehicleId)?.busNumber ?? i.vehicleId,
          },
          {
            key: 'title',
            header: 'Incident',
            render: (i) => (
              <div>
                <div style={{ fontWeight: 600 }}>{i.title}</div>
                <div className="tc-supporting-text">{i.description}</div>
              </div>
            ),
          },
          {
            key: 'sev',
            header: 'Severity',
            render: (i) => (
              <StatusBadge
                label={i.severity}
                tone={i.severity === 'critical' || i.severity === 'high' ? 'danger' : 'warning'}
              />
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (i) => (
              <StatusBadge
                label={i.status}
                tone={i.status === 'resolved' ? 'success' : i.status === 'reviewing' ? 'warning' : 'danger'}
              />
            ),
          },
          {
            key: 'actions',
            header: 'Review',
            render: (i) => (
              <div style={{ display: 'flex', gap: '6px' }}>
                {i.status === 'open' && (
                  <Button size="sm" variant="secondary" onClick={() => updateIncidentStatus(i.id, 'reviewing')}>
                    Review
                  </Button>
                )}
                {i.status !== 'resolved' && (
                  <Button size="sm" variant="success" onClick={() => updateIncidentStatus(i.id, 'resolved')}>
                    Resolve
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />
    </Card>
  );
};

export default IncidentsEmergency;
