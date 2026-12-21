import React from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { DEMO_STAFF_DIRECTORY, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoUser } from '../../types/domain';

export const BusIncharges: React.FC = () => {
  const incharges = DEMO_STAFF_DIRECTORY.filter((u) => u.role === 'incharge');

  return (
    <Card title="Bus Incharges Roster (Demo)" subtitle="Onboard coordinators assigned to campus buses" flush>
      <DataTable<DemoUser>
        data={incharges}
        rowKey={(i) => i.uid}
        columns={[
          { key: 'name', header: 'Incharge Name', render: (i) => <span style={{ fontWeight: 600 }}>{i.displayName}</span> },
          { key: 'id', header: 'Employee ID', render: (i) => i.identifier },
          { key: 'phone', header: 'Contact', render: (i) => i.phone },
          {
            key: 'vehicle',
            header: 'Assigned Vehicle',
            render: (i) => {
              const v = DEMO_VEHICLES.find((item) => item.id === i.assignedVehicleId);
              return v ? `${v.busNumber} (${v.registrationNumber})` : 'Unassigned';
            },
          },
          {
            key: 'status',
            header: 'Status',
            render: (i) => (
              <StatusBadge label={i.status} tone={i.status === 'active' ? 'success' : 'neutral'} />
            ),
          },
        ]}
      />
    </Card>
  );
};

export default BusIncharges;
