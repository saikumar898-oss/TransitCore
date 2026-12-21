import React from 'react';
import { Card, DataTable, StatCard, StatusBadge } from '../../components/data-display';
import { ResponsiveGrid } from '../../components/common';
import { CalendarCheck, QrCode } from 'lucide-react';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07 } from '../../data/demoData';
import type { DemoAttendanceRecord } from '../../types/domain';

export const MyAttendance: React.FC = () => {
  const { attendance } = useDemoState();
  const student = DEMO_PASSENGERS_BUS_07[0];
  const myRecords = attendance.filter((a) => a.passengerId === student.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <ResponsiveGrid columns={2}>
        <StatCard
          label="Today's Boarding Status"
          value={myRecords.length > 0 ? 'Boarded' : 'Not Yet Boarded'}
          meta="Updates automatically when Bus Incharge records your boarding"
          tone={myRecords.length > 0 ? 'success' : 'neutral'}
          icon={<CalendarCheck size={20} />}
        />
        <StatCard
          label="Assigned QR Token"
          value={student.qrCodeToken}
          meta={`${student.name} • ${student.institutionalId}`}
          tone="info"
          icon={<QrCode size={20} />}
        />
      </ResponsiveGrid>

      <Card title="My Boarding Records (Demo)" flush>
        <DataTable<DemoAttendanceRecord>
          data={myRecords}
          rowKey={(r) => r.id}
          emptyTitle="No boarding recorded for today's trip yet"
          emptyDescription="Once the Bus Incharge scans your QR pass or verifies you manually on Bus 07, your record will appear here."
          columns={[
            { key: 'trip', header: 'Trip ID', render: (r) => r.tripId },
            {
              key: 'method',
              header: 'Verification Method',
              render: (r) => (r.method === 'qr_preview' ? 'QR Scan Preview' : `Manual (${r.reason ?? 'Fallback'})`),
            },
            { key: 'time', header: 'Boarded At', render: (r) => r.boardedAt },
            {
              key: 'sync',
              header: 'Sync Status',
              render: (r) => (
                <StatusBadge
                  label={r.syncStatus === 'synced' ? 'Synced' : 'Pending Offline Sync'}
                  tone={r.syncStatus === 'synced' ? 'success' : 'warning'}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default MyAttendance;
