import React from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import type { DemoMaintenanceRecord } from '../../types/domain';

export const VehicleMaintenance: React.FC = () => {
  const { maintenanceRecords, updateMaintenanceStatus } = useDemoState();

  return (
    <Card title="Vehicle Maintenance & Safety Gate (Demo)" subtitle="Issues reported by drivers appear here immediately." flush>
      <DataTable<DemoMaintenanceRecord>
        data={maintenanceRecords}
        rowKey={(m) => m.id}
        columns={[
          {
            key: 'bus',
            header: 'Vehicle',
            render: (m) => DEMO_VEHICLES.find((v) => v.id === m.vehicleId)?.busNumber ?? m.vehicleId,
          },
          { key: 'title', header: 'Issue Description', render: (m) => m.title },
          {
            key: 'sev',
            header: 'Severity',
            render: (m) => (
              <StatusBadge
                label={m.severity}
                tone={m.severity === 'critical' ? 'danger' : m.severity === 'moderate' ? 'warning' : 'info'}
              />
            ),
          },
          { key: 'by', header: 'Reported By', render: (m) => `${m.reportedBy} (${m.reportedAt})` },
          {
            key: 'status',
            header: 'Status',
            render: (m) => (
              <StatusBadge
                label={m.status}
                tone={m.status === 'resolved' ? 'success' : m.status === 'scheduled' ? 'info' : 'warning'}
              />
            ),
          },
          {
            key: 'action',
            header: 'Action',
            render: (m) =>
              m.status !== 'resolved' ? (
                <Button size="sm" variant="success" onClick={() => updateMaintenanceStatus(m.id, 'resolved')}>
                  Mark Resolved
                </Button>
              ) : (
                <span className="tc-supporting-text">Completed</span>
              ),
          },
        ]}
      />
    </Card>
  );
};

export default VehicleMaintenance;
