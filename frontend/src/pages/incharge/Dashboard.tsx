import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Armchair,
  Bus,
  MapPin,
  QrCode,
  RefreshCw,
  Search,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import {
  Card,
  DataTable,
  DualGPSBadge,
  ProgressBar,
  StatCard,
  StatusBadge,
} from '../../components/data-display';
import { Alert, OfflineIndicator } from '../../components/feedback';
import { Badge, Button, Checkbox, Input, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import {
  DEMO_PASSENGERS_BUS_07,
  DEMO_ROUTES,
  DEMO_USERS,
  DEMO_VEHICLES,
} from '../../data/demoData';
import type { DemoAttendanceRecord, DemoPassenger } from '../../types/domain';

export const InchargeDashboard: React.FC = () => {
  const {
    trips,
    gpsRecords,
    attendance,
    offlineQueueMode,
    setOfflineQueueMode,
    recordDemoBoarding,
    syncPendingOfflineRecords,
    addDemoIncident,
  } = useDemoState();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPassengerId, setSelectedPassengerId] = useState(DEMO_PASSENGERS_BUS_07[0].id);
  const [manualReason, setManualReason] = useState('ID card barcode faded');
  const [boardingAlert, setBoardingAlert] = useState<{
    tone: 'success' | 'warning' | 'danger';
    text: string;
  } | null>(null);

  const [incidentType, setIncidentType] = useState<'delay' | 'traffic' | 'breakdown'>('delay');
  const [incidentTitle, setIncidentTitle] = useState('');
  const [incidentSent, setIncidentSent] = useState(false);

  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const route = DEMO_ROUTES.find((r) => r.id === vehicle.routeId)!;
  const activeTrip = trips.find((t) => t.id === 'trip-07-am')!;
  const gps = gpsRecords.find((g) => g.vehicleId === vehicle.id)!;
  const driver = DEMO_USERS.driver;

  const busAttendance = useMemo(
    () => attendance.filter((a) => a.vehicleId === vehicle.id),
    [attendance, vehicle.id]
  );
  const pendingOfflineCount = busAttendance.filter((a) => a.syncStatus === 'pending_offline').length;

  const availableStudentSeats = Math.max(0, vehicle.studentSeats - activeTrip.occupiedStudentSeats);
  const availableFacultySeats = Math.max(0, vehicle.facultySeats - activeTrip.occupiedFacultySeats);
  const isStudentFull = availableStudentSeats === 0;
  const isFacultyFull = availableFacultySeats === 0;

  const filteredPassengers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DEMO_PASSENGERS_BUS_07;
    return DEMO_PASSENGERS_BUS_07.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.institutionalId.toLowerCase().includes(q) ||
        p.stopName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSimulateBoarding = (passenger: DemoPassenger, method: 'qr_preview' | 'manual') => {
    const result = recordDemoBoarding(
      passenger.id,
      passenger.name,
      passenger.passengerType,
      method,
      method === 'manual' ? manualReason : undefined
    );
    setBoardingAlert({
      tone: result.ok ? 'success' : 'danger',
      text: result.message,
    });
  };

  const handleSync = () => {
    const synced = syncPendingOfflineRecords();
    setBoardingAlert({
      tone: 'success',
      text:
        synced > 0
          ? `Simulated sync completed for ${synced} queued record(s).`
          : 'No pending offline records to synchronize.',
    });
  };

  const handleIncidentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentTitle.trim()) return;
    addDemoIncident({
      vehicleId: vehicle.id,
      tripId: activeTrip.id,
      routeId: route.id,
      type: incidentType,
      severity: incidentType === 'breakdown' ? 'high' : 'medium',
      title: incidentTitle.trim(),
      description: 'Reported via Bus Incharge Dashboard (Demo).',
      reportedBy: 'Incharge (EMP-207)',
    });
    setIncidentTitle('');
    setIncidentSent(true);
  };

  const selectedPassenger =
    DEMO_PASSENGERS_BUS_07.find((p) => p.id === selectedPassengerId) ?? DEMO_PASSENGERS_BUS_07[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <Alert variant="info" title="Bus Incharge Workspace (Demo)">
          Managing {vehicle.busNumber} ({route.code} — {route.name}) • Driver: {driver.displayName}.
          QR scanning and offline sync below are local UI demonstrations, not camera or IndexedDB server sync.
        </Alert>
        <OfflineIndicator isOffline={offlineQueueMode} pendingCount={pendingOfflineCount} />
      </div>

      {(isStudentFull || isFacultyFull) && (
        <Alert variant="danger" title="Seat Capacity Limit Reached">
          {isStudentFull && 'Student seat allocation (60/60) is full. '}
          {isFacultyFull && 'Faculty seat allocation (10/10) is full. '}
          Over-capacity boarding is blocked.
        </Alert>
      )}

      <ResponsiveGrid columns={4}>
        <StatCard
          label="Assigned Bus & Trip"
          value={vehicle.busNumber}
          meta={`${activeTrip.shift} • ${activeTrip.scheduledDeparture}`}
          tone="info"
          icon={<Bus size={20} />}
        />
        <StatCard
          label="Student Seats"
          value={`${activeTrip.occupiedStudentSeats} / ${vehicle.studentSeats}`}
          meta={`${availableStudentSeats} available`}
          tone={isStudentFull ? 'danger' : 'success'}
          icon={<Armchair size={20} />}
        />
        <StatCard
          label="Faculty Seats (incl. Incharge)"
          value={`${activeTrip.occupiedFacultySeats} / ${vehicle.facultySeats}`}
          meta={`${availableFacultySeats} available`}
          tone={isFacultyFull ? 'danger' : 'info'}
          icon={<UserCheck size={20} />}
        />
        <StatCard
          label="Pending Offline Records"
          value={pendingOfflineCount}
          meta={offlineQueueMode ? 'Offline queue active' : 'Online demo mode'}
          tone={pendingOfflineCount > 0 ? 'warning' : 'neutral'}
          icon={<WifiOff size={20} />}
        />
      </ResponsiveGrid>

      <ResponsiveGrid columns={2}>
        <Card
          title="QR Boarding Preview & Manual Verification"
          subtitle="Preview only — does not activate device camera."
          action={<Badge variant="neutral">Simulated QR</Badge>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Select
              label="Select Manifest Passenger"
              value={selectedPassenger.id}
              onChange={(e) => setSelectedPassengerId(e.target.value)}
              options={DEMO_PASSENGERS_BUS_07.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.institutionalId} • ${p.passengerType})`,
              }))}
            />

            <Input
              label="Manual Fallback Reason (if not using QR)"
              value={manualReason}
              onChange={(e) => setManualReason(e.target.value)}
              placeholder="e.g. ID card missing"
            />

            {boardingAlert && (
              <Alert variant={boardingAlert.tone}>{boardingAlert.text}</Alert>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <Button
                variant="primary"
                leftIcon={<QrCode size={16} />}
                onClick={() => handleSimulateBoarding(selectedPassenger, 'qr_preview')}
              >
                Simulate QR Scan ({selectedPassenger.qrCodeToken})
              </Button>
              <Button
                variant="secondary"
                leftIcon={<UserCheck size={16} />}
                onClick={() => handleSimulateBoarding(selectedPassenger, 'manual')}
              >
                Manual Verify
              </Button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', paddingTop: '8px' }}>
              <ProgressBar
                label="Student Capacity (60)"
                value={activeTrip.occupiedStudentSeats}
                max={vehicle.studentSeats}
                tone={isStudentFull ? 'danger' : 'info'}
              />
              <ProgressBar
                label="Faculty Capacity (10)"
                value={activeTrip.occupiedFacultySeats}
                max={vehicle.facultySeats}
                tone={isFacultyFull ? 'danger' : 'success'}
              />
            </div>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <Card
            title="Dual GPS Verification Status"
            subtitle={gps.lastKnownLocationLabel}
            action={<DualGPSBadge state={gps.state} />}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space-3)' }}>
              <div style={{ padding: '10px', borderRadius: 'var(--radius-control)', border: '1px solid var(--color-border-default)' }}>
                <div className="tc-supporting-text">Driver GPS</div>
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                  <MapPin size={14} />
                  <span>{gps.driverStream.connectivity.toUpperCase()}</span>
                </div>
                <div className="tc-supporting-text">
                  ±{gps.driverStream.accuracyMeters}m • {gps.driverStream.timestamp}
                </div>
              </div>
              <div style={{ padding: '10px', borderRadius: 'var(--radius-control)', border: '1px solid var(--color-border-default)' }}>
                <div className="tc-supporting-text">Incharge GPS</div>
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                  <MapPin size={14} />
                  <span>{gps.inchargeStream.connectivity.toUpperCase()}</span>
                </div>
                <div className="tc-supporting-text">
                  ±{gps.inchargeStream.accuracyMeters}m • {gps.inchargeStream.timestamp}
                </div>
              </div>
            </div>
          </Card>

          <Card title="Offline Queue & Sync Simulation">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <Checkbox
                label="Simulate Offline Connectivity"
                description="New boarding records will be marked Pending Offline instead of Synced."
                checked={offlineQueueMode}
                onChange={(e) => setOfflineQueueMode(e.target.checked)}
              />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw size={15} />}
                onClick={handleSync}
              >
                Simulate Sync ({pendingOfflineCount} pending)
              </Button>
            </div>
          </Card>
        </div>
      </ResponsiveGrid>

      <ResponsiveGrid columns={2}>
        <Card
          title="Searchable Passenger Manifest (Bus 07)"
          subtitle={`${filteredPassengers.length} matching records`}
        >
          <div style={{ marginBottom: 'var(--space-3)' }}>
            <Input
              placeholder="Search by name, ID, or stop..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search size={15} />}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {filteredPassengers.map((p) => {
              const boarded = busAttendance.some((a) => a.passengerId === p.id);
              return (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-control)',
                    border: '1px solid var(--color-border-subtle)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{p.name}</div>
                    <div className="tc-supporting-text">
                      {p.institutionalId} • {p.passengerType} • {p.stopName}
                    </div>
                  </div>
                  {boarded ? (
                    <StatusBadge label="Boarded" tone="success" />
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSimulateBoarding(p, 'qr_preview')}
                    >
                      Board
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Report Delay or Incident (Demo)">
          <form
            onSubmit={handleIncidentSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
          >
            <Select
              label="Incident Type"
              value={incidentType}
              onChange={(e) => setIncidentType(e.target.value as 'delay' | 'traffic' | 'breakdown')}
              options={[
                { value: 'delay', label: 'Schedule Delay' },
                { value: 'traffic', label: 'Traffic Congestion' },
                { value: 'breakdown', label: 'Vehicle Breakdown' },
              ]}
            />
            <Input
              label="Summary"
              value={incidentTitle}
              onChange={(e) => setIncidentTitle(e.target.value)}
              placeholder="e.g. Heavy traffic near Tech Gate"
              required
            />
            {incidentSent && (
              <Alert variant="success">
                Demonstration incident added to shared state (visible in Admin Dashboard).
              </Alert>
            )}
            <Button type="submit" variant="warning" leftIcon={<AlertTriangle size={15} />}>
              Submit Local Incident
            </Button>
          </form>
        </Card>
      </ResponsiveGrid>

      <Card title="Recent Boarding Records (Bus 07)" flush>
        <DataTable<DemoAttendanceRecord>
          data={busAttendance}
          rowKey={(row) => row.id}
          columns={[
            { key: 'name', header: 'Passenger', render: (r) => r.passengerName },
            {
              key: 'type',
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
              header: 'Sync State',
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
    </div>
  );
};

export default InchargeDashboard;
