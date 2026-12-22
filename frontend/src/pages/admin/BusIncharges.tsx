import React, { useEffect, useState } from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { DEMO_VEHICLES } from '../../data/demoData';
import { adminService, type AdminUserDTO } from '../../services/adminService';
import { isMockApiEnabled } from '../../services/apiClient';

export const BusIncharges: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [incharges, setIncharges] = useState<AdminUserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminService
      .listUsers({ role: 'incharge' })
      .then((res) => {
        if (active) setIncharges(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load bus incharges.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card
      title={isMock ? 'Bus Incharges Roster (Demo)' : 'Bus Incharges Roster'}
      subtitle="Onboard coordinators assigned to campus buses"
      flush={!loading && !error}
    >
      {error && (
        <div style={{ padding: 'var(--space-4)' }}>
          <Alert variant="danger">{error}</Alert>
        </div>
      )}
      <DataTable<AdminUserDTO>
        data={incharges}
        rowKey={(i) => i.uid}
        isLoading={loading}
        emptyTitle="No bus incharge accounts found"
        columns={[
          { key: 'name', header: 'Incharge Name', render: (i) => <span style={{ fontWeight: 600 }}>{i.displayName}</span> },
          { key: 'id', header: 'Employee ID', render: (i) => i.institutionalId },
          { key: 'phone', header: 'Contact', render: (i) => i.phone || '—' },
          {
            key: 'vehicle',
            header: 'Assigned Vehicle',
            render: (i) => {
              const v = DEMO_VEHICLES.find((item) => item.id === i.assignedVehicleId);
              return v ? `${v.busNumber} (${v.registrationNumber})` : i.assignedVehicleId || 'Unassigned';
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
