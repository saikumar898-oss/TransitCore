import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Input, Select } from '../../components/ui';
import { DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoVehicle } from '../../types/domain';

export const FleetManagement: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEMO_VEHICLES.filter((v) => {
      const matchesText =
        !q || v.busNumber.toLowerCase().includes(q) || v.registrationNumber.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
      return matchesText && matchesStatus;
    });
  }, [search, statusFilter]);

  return (
    <Card title="Fleet Management (Demo)" subtitle="Vehicle registration, configurable capacities, and dispatch readiness">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <Input
          placeholder="Search bus number or registration..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
        />
        <Select
          aria-label="Filter by vehicle status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'active', label: 'Active' },
            { value: 'available', label: 'Available (Standby)' },
            { value: 'maintenance', label: 'Maintenance' },
          ]}
        />
      </div>

      <DataTable<DemoVehicle>
        data={filtered}
        rowKey={(v) => v.id}
        columns={[
          {
            key: 'bus',
            header: 'Vehicle',
            render: (v) => (
              <div>
                <div style={{ fontWeight: 600 }}>{v.busNumber}</div>
                <div className="tc-supporting-text">{v.registrationNumber}</div>
              </div>
            ),
          },
          {
            key: 'route',
            header: 'Route',
            render: (v) => {
              const r = DEMO_ROUTES.find((item) => item.id === v.routeId);
              return r ? `${r.code} — ${r.name}` : 'Unassigned';
            },
          },
          {
            key: 'cap',
            header: 'Configured Capacity',
            render: (v) => `${v.totalSeats} (${v.studentSeats} Stu / ${v.facultySeats} Fac)`,
          },
          {
            key: 'ready',
            header: 'Dispatch Gate',
            render: (v) => (
              <StatusBadge
                label={v.readinessConfirmed ? 'Ready' : 'Blocked'}
                tone={v.readinessConfirmed ? 'success' : 'danger'}
              />
            ),
          },
          {
            key: 'status',
            header: 'Operational Status',
            render: (v) => (
              <StatusBadge
                label={v.status}
                tone={v.status === 'active' ? 'success' : v.status === 'available' ? 'info' : 'warning'}
              />
            ),
          },
        ]}
      />
    </Card>
  );
};

export default FleetManagement;
