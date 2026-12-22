import React, { useEffect, useState } from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { DEMO_VEHICLES } from '../../data/demoData';
import { adminService, type AdminUserDTO } from '../../services/adminService';
import { isMockApiEnabled } from '../../services/apiClient';

export const Drivers: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [drivers, setDrivers] = useState<AdminUserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminService
      .listUsers({ role: 'driver' })
      .then((res) => {
        if (active) setDrivers(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load drivers.');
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
      title={isMock ? 'Drivers Roster (Demo)' : 'Drivers Roster'}
      subtitle="Active and standby campus fleet drivers"
      flush={!loading && !error}
    >
      {error && (
        <div style={{ padding: 'var(--space-4)' }}>
          <Alert variant="danger">{error}</Alert>
        </div>
      )}
      <DataTable<AdminUserDTO>
        data={drivers}
        rowKey={(d) => d.uid}
        isLoading={loading}
        emptyTitle="No driver accounts found"
        columns={[
          { key: 'name', header: 'Driver Name', render: (d) => <span style={{ fontWeight: 600 }}>{d.displayName}</span> },
          { key: 'id', header: 'Driver ID', render: (d) => d.institutionalId },
          { key: 'phone', header: 'Contact', render: (d) => d.phone || '—' },
          {
            key: 'vehicle',
            header: 'Assigned Vehicle',
            render: (d) => {
              const v = DEMO_VEHICLES.find((item) => item.id === d.assignedVehicleId);
              return v ? `${v.busNumber} (${v.registrationNumber})` : d.assignedVehicleId || 'Unassigned';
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
