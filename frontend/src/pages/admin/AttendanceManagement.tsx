import React, { useMemo, useState } from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Badge, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import type { DemoAttendanceRecord } from '../../types/domain';

export const AttendanceManagement: React.FC = () => {
  const { attendance } = useDemoState();
  const [roleFilter, setRoleFilter] = useState('all');
  const [syncFilter, setSyncFilter] = useState('all');

  const filtered = useMemo(() => {
    return attendance.filter((a) => {
      const matchesRole = roleFilter === 'all' || a.passengerType === roleFilter;
      const matchesSync = syncFilter === 'all' || a.syncStatus === syncFilter;
      return matchesRole && matchesSync;
    });
  }, [attendance, roleFilter, syncFilter]);

  return (
    <Card title="Fleet Attendance Management (Demo)" subtitle="Live shared boarding records across campus buses">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <Select
          aria-label="Filter by passenger role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Passengers' },
            { value: 'student', label: 'Students' },
            { value: 'faculty', label: 'Faculty' },
          ]}
        />
        <Select
          aria-label="Filter by sync state"
          value={syncFilter}
          onChange={(e) => setSyncFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Sync States' },
            { value: 'synced', label: 'Synced' },
            { value: 'pending_offline', label: 'Pending Offline' },
          ]}
        />
      </div>

      <DataTable<DemoAttendanceRecord>
        data={filtered}
        rowKey={(r) => r.id}
        columns={[
          { key: 'name', header: 'Passenger', render: (r) => r.passengerName },
          {
            key: 'bus',
            header: 'Vehicle',
            render: (r) => DEMO_VEHICLES.find((v) => v.id === r.vehicleId)?.busNumber ?? r.vehicleId,
          },
          {
            key: 'type',
            header: 'Category',
            render: (r) => <Badge variant={r.passengerType === 'faculty' ? 'info' : 'neutral'}>{r.passengerType}</Badge>,
          },
          {
            key: 'method',
            header: 'Method',
            render: (r) => (r.method === 'qr_preview' ? 'QR Preview' : `Manual (${r.reason ?? 'Fallback'})`),
          },
          { key: 'time', header: 'Boarded At', render: (r) => r.boardedAt },
          {
            key: 'sync',
            header: 'Sync Status',
            render: (r) => (
              <StatusBadge
                label={r.syncStatus === 'synced' ? 'Synced' : 'Pending Offline'}
                tone={r.syncStatus === 'synced' ? 'success' : 'warning'}
              />
            ),
          },
        ]}
      />
    </Card>
  );
};

export default AttendanceManagement;
