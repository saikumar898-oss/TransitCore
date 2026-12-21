import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert, OfflineIndicator } from '../../components/feedback';
import { Button, Checkbox } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import type { DemoAttendanceRecord } from '../../types/domain';

export const OfflineSync: React.FC = () => {
  const { attendance, offlineQueueMode, setOfflineQueueMode, syncPendingOfflineRecords } = useDemoState();
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const pendingRecords = attendance.filter((a) => a.syncStatus === 'pending_offline');

  const handleSync = () => {
    const count = syncPendingOfflineRecords();
    setSyncMessage(
      count > 0
        ? `Simulated synchronization completed for ${count} pending record(s).`
        : 'No pending offline records in queue.'
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="info" title="Offline Queue Demonstration">
        Real IndexedDB background synchronization is pending Phase 15. Toggle offline simulation
        below and record boarding on QR Attendance or Passenger List to test queuing and replay.
      </Alert>

      <Card
        title="Synchronization Controls"
        action={<OfflineIndicator isOffline={offlineQueueMode} pendingCount={pendingRecords.length} />}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Checkbox
            label="Simulate Offline Mode"
            description="When enabled, new attendance entries are queued as Pending Offline."
            checked={offlineQueueMode}
            onChange={(e) => setOfflineQueueMode(e.target.checked)}
          />
          {syncMessage && <Alert variant="success">{syncMessage}</Alert>}
          <div>
            <Button variant="primary" leftIcon={<RefreshCw size={15} />} onClick={handleSync}>
              Sync Pending Records ({pendingRecords.length})
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Pending Offline Queue" flush>
        <DataTable<DemoAttendanceRecord>
          data={pendingRecords}
          rowKey={(r) => r.id}
          emptyTitle="Offline queue is empty"
          emptyDescription="All boarding records are currently synchronized."
          columns={[
            { key: 'name', header: 'Passenger', render: (r) => r.passengerName },
            { key: 'method', header: 'Method', render: (r) => r.method },
            { key: 'time', header: 'Captured At', render: (r) => r.boardedAt },
            {
              key: 'status',
              header: 'Queue State',
              render: () => <StatusBadge label="Pending Offline" tone="warning" />,
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default OfflineSync;
