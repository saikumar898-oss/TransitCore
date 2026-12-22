import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Badge, Input, Select } from '../../components/ui';
import { DEMO_PASSENGERS_BUS_07, DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import { adminService, type AdminUserDTO } from '../../services/adminService';
import { isMockApiEnabled } from '../../services/apiClient';

export const StudentsFaculty: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [liveUsers, setLiveUsers] = useState<AdminUserDTO[]>([]);
  const [loading, setLoading] = useState(!isMock);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isMock) return;
    let active = true;
    setLoading(true);
    adminService
      .listUsers({ role: 'student' })
      .then((res) => {
        if (active) setLiveUsers(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load passenger accounts.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isMock]);

  const filteredDemo = useMemo(() => {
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

  const filteredLive = useMemo(() => {
    const q = search.trim().toLowerCase();
    return liveUsers.filter((u) => {
      const category = u.passengerCategory ?? 'student';
      const matchesText =
        !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.institutionalId.toLowerCase().includes(q) ||
        (u.department ?? '').toLowerCase().includes(q);
      const matchesType = typeFilter === 'all' || category === typeFilter;
      return matchesText && matchesType;
    });
  }, [liveUsers, search, typeFilter]);

  return (
    <Card
      title={isMock ? 'Students & Faculty Passengers (Demo)' : 'Students & Faculty Passengers'}
      subtitle="Institutional passenger accounts with category and assignment details"
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <Input
          placeholder="Search passenger, ID, or department..."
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

      {error && (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert variant="danger">{error}</Alert>
        </div>
      )}

      {isMock ? (
        <DataTable
          data={filteredDemo}
          rowKey={(p) => p.id}
          isLoading={loading}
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
                <Badge variant={p.passengerType === 'faculty' ? 'info' : 'neutral'}>{p.passengerType}</Badge>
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
      ) : (
        <DataTable<AdminUserDTO>
          data={filteredLive}
          rowKey={(u) => u.uid}
          isLoading={loading}
          emptyTitle="No passenger accounts found"
          emptyDescription="No student or faculty passenger accounts match the current filter."
          columns={[
            {
              key: 'name',
              header: 'Passenger',
              render: (u) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{u.displayName}</div>
                  <div className="tc-supporting-text">{u.department || 'General'}</div>
                </div>
              ),
            },
            { key: 'id', header: 'Institutional ID', render: (u) => u.institutionalId },
            {
              key: 'type',
              header: 'Category',
              render: (u) => (
                <Badge variant={(u.passengerCategory ?? 'student') === 'faculty' ? 'info' : 'neutral'}>
                  {u.passengerCategory ?? 'student'}
                </Badge>
              ),
            },
            { key: 'phone', header: 'Contact', render: (u) => u.phone || '—' },
            {
              key: 'status',
              header: 'Status',
              render: (u) => (
                <StatusBadge label={u.status} tone={u.status === 'active' ? 'success' : 'neutral'} />
              ),
            },
          ]}
        />
      )}
    </Card>
  );
};

export default StudentsFaculty;
