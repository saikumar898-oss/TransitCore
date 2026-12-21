import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Card, DataTable } from '../../components/data-display';
import { Badge, Input, Select } from '../../components/ui';
import { DEMO_PASSENGERS_BUS_07, DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoPassenger } from '../../types/domain';

export const StudentsFaculty: React.FC = () => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEMO_PASSENGERS_BUS_07.filter((p) => {
      const matchesText =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.institutionalId.toLowerCase().includes(q) ||
        p.stopName.toLowerCase().includes(q);
      const matchesType = typeFilter === 'all' || p.passengerType === typeFilter;
      return matchesText && matchesType;
    });
  }, [search, typeFilter]);

  return (
    <Card title="Students & Faculty Passengers (Demo)" subtitle="Shared passenger roster with QR identifiers and stop assignments">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <Input
          placeholder="Search passenger, ID, or stop..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
        />
        <Select
          aria-label="Filter by passenger type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Passengers' },
            { value: 'student', label: 'Students' },
            { value: 'faculty', label: 'Faculty' },
          ]}
        />
      </div>

      <DataTable<DemoPassenger>
        data={filtered}
        rowKey={(p) => p.id}
        columns={[
          {
            key: 'name',
            header: 'Passenger',
            render: (p) => (
              <div>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div className="tc-supporting-text">{p.department}</div>
              </div>
            ),
          },
          { key: 'id', header: 'Institutional ID', render: (p) => p.institutionalId },
          {
            key: 'type',
            header: 'Category',
            render: (p) => (
              <Badge variant={p.passengerType === 'faculty' ? 'info' : 'neutral'}>
                {p.passengerType}
              </Badge>
            ),
          },
          {
            key: 'bus',
            header: 'Assigned Bus / Route',
            render: (p) => {
              const v = DEMO_VEHICLES.find((item) => item.id === p.assignedVehicleId);
              const r = DEMO_ROUTES.find((item) => item.id === p.assignedRouteId);
              return `${v?.busNumber ?? p.assignedVehicleId} (${r?.code ?? p.assignedRouteId})`;
            },
          },
          { key: 'stop', header: 'Stop', render: (p) => p.stopName },
          { key: 'qr', header: 'QR Token', render: (p) => <code>{p.qrCodeToken}</code> },
        ]}
      />
    </Card>
  );
};

export default StudentsFaculty;
