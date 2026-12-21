import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DualGPSBadge, ProgressBar } from '../../components/data-display';
import { Alert, OfflineIndicator } from '../../components/feedback';
import { Button, Checkbox, Input, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import {
  DEMO_PASSENGERS_BUS_07,
  DEMO_ROUTES,
  DEMO_USERS,
  DEMO_VEHICLES,
} from '../../data/demoData';
import type { DemoPassenger } from '../../types/domain';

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
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedPassengerId, setSelectedPassengerId] = useState(DEMO_PASSENGERS_BUS_07[0].id);
  const [manualReason, setManualReason] = useState('ID card barcode faded');
  const [boardingFeedback, setBoardingFeedback] = useState<{
    tone: 'success' | 'danger';
    text: string;
  } | null>(null);

  const [incidentType, setIncidentType] = useState<'delay' | 'traffic' | 'breakdown'>('delay');
  const [incidentTitle, setIncidentTitle] = useState('');
  const [incidentSaved, setIncidentSaved] = useState(false);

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
    return DEMO_PASSENGERS_BUS_07.filter((p) => {
      const matchesText =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.institutionalId.toLowerCase().includes(q) ||
        p.stopName.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'all' || p.passengerType === roleFilter;
      return matchesText && matchesRole;
    });
  }, [searchQuery, roleFilter]);

  const selectedPassenger =
    DEMO_PASSENGERS_BUS_07.find((p) => p.id === selectedPassengerId) ?? DEMO_PASSENGERS_BUS_07[0];

  const handleBoard = (passenger: DemoPassenger, method: 'qr_preview' | 'manual') => {
    if (method === 'manual' && !manualReason.trim()) {
      setBoardingFeedback({
        tone: 'danger',
        text: 'Enter a manual fallback reason before verifying boarding manually.',
      });
      return;
    }
    const res = recordDemoBoarding(
      passenger.id,
      passenger.name,
      passenger.passengerType,
      method,
      method === 'manual' ? manualReason.trim() : undefined
    );
    setBoardingFeedback({
      tone: res.ok ? 'success' : 'danger',
      text: res.message,
    });
  };

  const handleSync = () => {
    const synced = syncPendingOfflineRecords();
    setBoardingFeedback({
      tone: 'success',
      text:
        synced > 0
          ? `Simulated sync completed for ${synced} queued record(s).`
          : 'Offline queue is already empty.',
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
      description: 'Submitted from Bus Incharge Boarding Workstation (Demo).',
      reportedBy: 'Incharge (EMP-207)',
    });
    setIncidentTitle('');
    setIncidentSaved(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Slim Capacity & Connectivity Workstation Header */}
      <section className="tc-ops-surface" aria-label="Bus 07 capacity and sync status">
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--color-border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
              {vehicle.busNumber} • {route.code} {route.name}
            </span>
            <span className="tc-supporting-text" style={{ marginLeft: '10px' }}>
              Driver: {driver.displayName} • {activeTrip.shift} ({activeTrip.scheduledDeparture}) • Demo Data
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <DualGPSBadge state={gps.state} />
            <OfflineIndicator isOffline={offlineQueueMode} pendingCount={pendingOfflineCount} />
          </div>
        </div>

        <div
          style={{
            padding: '14px 20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
            alignItems: 'center',
          }}
        >
          <ProgressBar
            label={`Student Seats: ${activeTrip.occupiedStudentSeats} / ${vehicle.studentSeats} (${availableStudentSeats} open)`}
            value={activeTrip.occupiedStudentSeats}
            max={vehicle.studentSeats}
            tone={isStudentFull ? 'danger' : 'info'}
          />
          <ProgressBar
            label={`Faculty Seats incl. Incharge: ${activeTrip.occupiedFacultySeats} / ${vehicle.facultySeats} (${availableFacultySeats} open)`}
            value={activeTrip.occupiedFacultySeats}
            max={vehicle.facultySeats}
            tone={isFacultyFull ? 'danger' : 'success'}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <Checkbox
              label="Offline Queue Mode"
              checked={offlineQueueMode}
              onChange={(e) => setOfflineQueueMode(e.target.checked)}
            />
            <Button size="sm" variant="secondary" onClick={handleSync}>
              Sync ({pendingOfflineCount})
            </Button>
          </div>
        </div>
      </section>

      {(isStudentFull || isFacultyFull) && (
        <Alert variant="danger" title="Seat Capacity Reached">
          {isStudentFull && 'Student seat pool (60/60) is full. '}
          {isFacultyFull && 'Faculty seat pool (10/10) is full. '}
          Over-capacity boarding is blocked.
        </Alert>
      )}

      {boardingFeedback && <Alert variant={boardingFeedback.tone}>{boardingFeedback.text}</Alert>}

      {/* 60 / 40 Boarding Workstation */}
      <div className="tc-layout-incharge">
        {/* Left: Searchable Passenger Manifest Table */}
        <section className="tc-ops-surface">
          <div className="tc-ops-surface__head">
            <h2 className="tc-ops-surface__title">Bus 07 Passenger Manifest</h2>
            <span className="tc-supporting-text">{filteredPassengers.length} passengers</span>
          </div>

          <div
            style={{
              padding: '12px 20px',
              borderBottom: '1px solid var(--color-border-subtle)',
              display: 'grid',
              gridTemplateColumns: '1fr 160px',
              gap: '10px',
            }}
          >
            <Input
              placeholder="Search name, ID, or stop..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search size={15} />}
            />
            <Select
              aria-label="Filter passenger category"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Roles' },
                { value: 'student', label: 'Students' },
                { value: 'faculty', label: 'Faculty' },
              ]}
            />
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="tc-table">
              <thead>
                <tr>
                  <th>Passenger</th>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Stop</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPassengers.map((p) => {
                  const boarded = busAttendance.some((a) => a.passengerId === p.id);
                  return (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 500 }}>{p.name}</td>
                      <td className="tc-tabular">{p.institutionalId}</td>
                      <td className="tc-supporting-text" style={{ textTransform: 'capitalize' }}>
                        {p.passengerType}
                      </td>
                      <td>{p.stopName}</td>
                      <td>
                        {boarded ? (
                          <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--color-status-success)' }}>
                            Boarded
                          </span>
                        ) : (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <Button size="sm" variant="primary" onClick={() => handleBoard(p, 'qr_preview')}>
                              QR Board
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => setSelectedPassengerId(p.id)}>
                              Select
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Verification Desk, Recent Log, Quick Incident */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">QR &amp; Manual Verification Desk (Simulated)</h2>
            </div>
            <div className="tc-ops-surface__body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Select
                label="Selected Passenger"
                value={selectedPassenger.id}
                onChange={(e) => setSelectedPassengerId(e.target.value)}
                options={DEMO_PASSENGERS_BUS_07.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.institutionalId} • ${p.passengerType})`,
                }))}
              />
              <Input
                label="Manual Fallback Reason"
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
                placeholder="Required for manual verification (e.g. ID card faded)"
              />
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Button variant="primary" onClick={() => handleBoard(selectedPassenger, 'qr_preview')}>
                  Simulate QR ({selectedPassenger.qrCodeToken})
                </Button>
                <Button variant="secondary" onClick={() => handleBoard(selectedPassenger, 'manual')}>
                  Manual Verify
                </Button>
              </div>
              <div className="tc-supporting-text" style={{ fontSize: '12px' }}>
                Simulated preview only — device camera scanning is pending ZXing integration.
              </div>
            </div>
          </section>

          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Recent Boarding Log</h2>
              <span className="tc-supporting-text tc-tabular">{busAttendance.length} recorded</span>
            </div>
            <div className="tc-ops-surface__body">
              {busAttendance.slice(0, 5).map((rec) => (
                <div key={rec.id} className="tc-ops-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{rec.passengerName}</div>
                    <div className="tc-supporting-text">
                      {rec.method === 'qr_preview' ? 'QR Preview' : `Manual (${rec.reason ?? 'Fallback'})`} • {rec.boardedAt}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 600,
                      color: rec.syncStatus === 'synced' ? 'var(--color-status-success)' : 'var(--color-status-warning-text)',
                    }}
                  >
                    {rec.syncStatus === 'synced' ? 'Synced' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Quick Delay / Incident Log</h2>
            </div>
            <div className="tc-ops-surface__body">
              <form onSubmit={handleIncidentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Select
                  label="Type"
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
                  onChange={(e) => {
                    setIncidentTitle(e.target.value);
                    setIncidentSaved(false);
                  }}
                  placeholder="e.g. Signal delay near Tech Gate"
                  required
                />
                {incidentSaved && <Alert variant="success">Incident added to Admin queue (Demo).</Alert>}
                <Button type="submit" variant="warning">
                  Log Incident
                </Button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default InchargeDashboard;
