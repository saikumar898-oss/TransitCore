import React from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { DEMO_STAFF_DIRECTORY, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoUser } from '../../types/domain';

export const Drivers: React.FC = () => {
  const drivers = DEMO_STAFF_DIRECTORY.filter((u) => u.role === 'driver');

  return (
    <Card title="Drivers Roster (Demo)" subtitle="Active and standby campus fleet drivers" flush>
      <DataTable<DemoUser>
        data={drivers}
        rowKey={(d) => d.uid}
        columns={[
          { key: 'name', header: 'Driver Name', render: (d) => <span style={{ fontWeight: 600 }}>{d.displayName}</span> },
          { key: 'id', header: 'Driver ID', render: (d) => d.identifier },
          { key: 'phone', header: 'Contact', render: (d) => d.phone },
          {
            key: 'vehicle',
            header: 'Assigned Vehicle',
            render: (d) => {
              const v = DEMO_VEHICLES.find((item) => item.id === d.assignedVehicleId);
              return v ? `${v.busNumber} (${v.registrationNumber})` : 'Unassigned';
            },
          },
          {
            key: 'status',
            header: 'Status',
            render: (d) => (
              <StatusBadge label={d.status} tone={d.status === 'active' ? 'success' : 'warning'} />
            ),
          },
        ]}
      />
    </Card>
  );
};

export default Drivers;
