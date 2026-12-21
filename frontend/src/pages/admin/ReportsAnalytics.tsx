import React from 'react';
import { Download } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, StatCard } from '../../components/data-display';
import { Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const ReportsAnalytics: React.FC = () => {
  const { trips, attendance, incidents, maintenanceRecords } = useDemoState();

  const handleExportAttendance = () => {
    downloadCsv(
      'transitcore-demo-attendance.csv',
      ['Record ID', 'Vehicle', 'Passenger', 'Category', 'Method', 'Boarded At', 'Sync Status'],
      attendance.map((a) => [
        a.id,
        DEMO_VEHICLES.find((v) => v.id === a.vehicleId)?.busNumber ?? a.vehicleId,
        a.passengerName,
        a.passengerType,
        a.method,
        a.boardedAt,
        a.syncStatus,
      ])
    );
  };

  const handleExportIncidents = () => {
    downloadCsv(
      'transitcore-demo-incidents.csv',
      ['Incident ID', 'Vehicle', 'Type', 'Severity', 'Title', 'Status', 'Reported At'],
      incidents.map((i) => [
        i.id,
        DEMO_VEHICLES.find((v) => v.id === i.vehicleId)?.busNumber ?? i.vehicleId,
        i.type,
        i.severity,
        i.title,
        i.status,
        i.reportedAt,
      ])
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <ResponsiveGrid columns={4}>
        <StatCard label="Tracked Trips (Demo)" value={trips.length} tone="info" />
        <StatCard label="Attendance Entries" value={attendance.length} tone="success" />
        <StatCard label="Incident Records" value={incidents.length} tone="warning" />
        <StatCard label="Maintenance Records" value={maintenanceRecords.length} tone="neutral" />
      </ResponsiveGrid>

      <ResponsiveGrid columns={2}>
        <Card title="Passenger Attendance Report (CSV)" subtitle="Exports current shared demonstration attendance records.">
          <Button variant="primary" leftIcon={<Download size={16} />} onClick={handleExportAttendance}>
            Export Attendance CSV
          </Button>
        </Card>

        <Card title="Incident & Delay History (CSV)" subtitle="Exports current shared demonstration incident logs.">
          <Button variant="secondary" leftIcon={<Download size={16} />} onClick={handleExportIncidents}>
            Export Incidents CSV
          </Button>
        </Card>
      </ResponsiveGrid>
    </div>
  );
};

export default ReportsAnalytics;
