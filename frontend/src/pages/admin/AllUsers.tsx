import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Badge, Input, Select } from '../../components/ui';
import { DEMO_STAFF_DIRECTORY } from '../../data/demoData';
import type { DemoUser } from '../../types/domain';

export const AllUsers: React.FC = () => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEMO_STAFF_DIRECTORY.filter((u) => {
      const matchesText =
        !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.identifier.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesText && matchesRole;
    });
  }, [search, roleFilter]);

  return (
    <Card title="All Users Directory (Demo)" subtitle="Search and filter registered institutional accounts">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <Input
          placeholder="Search name or identifier..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
        />
        <Select
          aria-label="Filter by user role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Roles' },
            { value: 'student', label: 'Student' },
            { value: 'driver', label: 'Driver' },
            { value: 'incharge', label: 'Bus Incharge' },
            { value: 'admin', label: 'Transport Admin' },
          ]}
        />
      </div>

      <DataTable<DemoUser>
        data={filtered}
        rowKey={(u) => u.uid}
        columns={[
          { key: 'name', header: 'Name', render: (u) => <span style={{ fontWeight: 600 }}>{u.displayName}</span> },
          { key: 'id', header: 'Identifier', render: (u) => u.identifier },
          { key: 'role', header: 'Role', render: (u) => <Badge variant="info">{u.role}</Badge> },
          { key: 'phone', header: 'Contact', render: (u) => u.phone },
          {
            key: 'status',
            header: 'Status',
            render: (u) => (
              <StatusBadge label={u.status} tone={u.status === 'active' ? 'success' : 'neutral'} />
            ),
          },
        ]}
      />
    </Card>
  );
};

export default AllUsers;
