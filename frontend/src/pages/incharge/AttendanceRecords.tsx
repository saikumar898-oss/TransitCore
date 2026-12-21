import React, { useMemo, useState } from 'react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Badge, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import type { DemoAttendanceRecord } from '../../types/domain';

export const AttendanceRecords: React.FC = () => {
  const { attendance } = useDemoState();
  const [methodFilter, setMethodFilter] = useState('all');

  const records = useMemo(() => {
    return attendance.filter((a) => {
      if (a.vehicleId !== 'veh-07') return false;
      if (methodFilter === 'all') return true;
      return a.method === methodFilter;
    });
  }, [attendance, methodFilter]);

  return (
    <Card
      title="Bus 07 Attendance Records"
      subtitle="Verified QR and manual fallback boarding entries"
      action={
        <div style={{ minWidth: '200px' }}>
          <Select
            aria-label="Filter by attendance method"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Methods' },
              { value: 'qr_preview', label: 'QR Preview Only' },
              { value: 'manual', label: 'Manual Fallback Only' },
            ]}
          />
        </div>
      }
      flush
    >
      <DataTable<DemoAttendanceRecord>
        data={records}
        rowKey={(r) => r.id}
        columns={[
          { key: 'name', header: 'Passenger', render: (r) => r.passengerName },
          {
            key: 'role',
            header: 'Role',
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

export default AttendanceRecords;
