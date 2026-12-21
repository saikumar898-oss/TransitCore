import React, { useState } from 'react';
import { DualGPSBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoInspectionItem, GPSTrackingState } from '../../types/domain';

export const DriverDashboard: React.FC = () => {
  const {
    trips,
    gpsRecords,
    bus07Inspection,
    updateInspectionItem,
    updateTripStatus,
    setVehicleGPSState,
    addDemoIncident,
    addDemoMaintenance,
    getVehicleReadiness,
  } = useDemoState();

  const [reportCategory, setReportCategory] = useState<'technical' | 'breakdown' | 'emergency'>('technical');
  const [reportTitle, setReportTitle] = useState('');
  const [reportNotes, setReportNotes] = useState('');
  const [reportError, setReportError] = useState<string | undefined>(undefined);
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);

  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const route = DEMO_ROUTES.find((r) => r.id === vehicle.routeId)!;
  const driverTrips = trips.filter((t) => t.vehicleId === vehicle.id);
  const morningTrip = driverTrips.find((t) => t.shift === 'Morning')!;
  const gps = gpsRecords.find((g) => g.vehicleId === vehicle.id)!;

  const readiness = getVehicleReadiness(vehicle.id);
  const isVehicleReady = readiness.ready;

  const handleReportSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reportTitle.trim()) {
      setReportError('Please enter a short summary before submitting.');
      setReportFeedback(null);
      return;
    }
    setReportError(undefined);

    if (reportCategory === 'technical') {
      addDemoMaintenance({
        vehicleId: vehicle.id,
        title: reportTitle.trim(),
        severity: 'moderate',
        reportedBy: 'Driver (DRV-107)',
      });
      setReportFeedback('Maintenance defect added to shared Admin Maintenance queue (Demo).');
    } else {
      addDemoIncident({
        vehicleId: vehicle.id,
        tripId: morningTrip.id,
        routeId: route.id,
        type: reportCategory,
        severity: reportCategory === 'emergency' ? 'critical' : 'high',
        title: reportTitle.trim(),
        description: reportNotes.trim() || 'Logged from Driver Operations Console.',
        reportedBy: 'Driver (DRV-107)',
      });
      setReportFeedback(
        reportCategory === 'emergency'
          ? 'Emergency preview logged locally. No real emergency alert was transmitted.'
          : 'Breakdown report added to shared Admin Incidents queue (Demo).'
      );
    }

    setReportTitle('');
    setReportNotes('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Stationary Command Strip */}
      <section className="tc-ops-banner" aria-label="Vehicle readiness and trip controls">
        <div>
          <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-status-warning-text)' }}>
            Stationary Vehicle Controls Only • Demonstration Mode
          </div>
          <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-text-primary)', marginTop: '4px' }}>
            {vehicle.busNumber} ({vehicle.registrationNumber}) — {route.code} {route.name}
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '2px' }}>
            Readiness:{' '}
            <strong style={{ color: isVehicleReady ? 'var(--color-status-success)' : 'var(--color-status-danger)' }}>
              {isVehicleReady ? 'Confirmed for Dispatch' : 'Blocked (Mandatory Check / Critical Issue)'}
            </strong>
            {' '}• Next preventive service in {vehicle.nextServiceKm} km
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {morningTrip.status !== 'in_progress' && morningTrip.status !== 'completed' && (
            <Button
              size="lg"
              variant="success"
              disabled={!isVehicleReady}
              onClick={() => updateTripStatus(morningTrip.id, 'in_progress')}
            >
              Start Morning Trip
            </Button>
          )}
          {morningTrip.status === 'in_progress' && (
            <Button
              size="lg"
              variant="secondary"
              onClick={() => updateTripStatus(morningTrip.id, 'completed')}
            >
              End Morning Trip
            </Button>
          )}
          {morningTrip.status === 'completed' && (
            <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--color-status-success)' }}>
              Morning Trip Completed
            </span>
          )}
        </div>
      </section>

      {!isVehicleReady && (
        <Alert variant="danger" title="Trip Start Blocked by Safety Gate">
          Resolve all critical or pending mandatory inspection items below before starting a trip.
        </Alert>
      )}

      {/* 55 / 45 Operations Split */}
      <div className="tc-layout-driver">
        {/* Left: Pre-Trip Inspection Table */}
        <section className="tc-ops-surface">
          <div className="tc-ops-surface__head">
            <h2 className="tc-ops-surface__title">Pre-Trip Safety Inspection Checklist</h2>
            <span
              style={{
                fontSize: '12.5px',
                fontWeight: 600,
                color: isVehicleReady ? 'var(--color-status-success)' : 'var(--color-status-danger)',
              }}
            >
              {isVehicleReady ? 'All Mandatory Passed' : 'Action Required'}
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="tc-table">
              <thead>
                <tr>
                  <th>Inspection Item</th>
                  <th>System</th>
                  <th>Condition</th>
                </tr>
              </thead>
              <tbody>
                {bus07Inspection.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.label}</td>
                    <td className="tc-supporting-text">{item.category}</td>
                    <td>
                      <div style={{ width: '160px' }}>
                        <Select
                          aria-label={`Inspection status for ${item.label}`}
                          value={item.status}
                          onChange={(e) =>
                            updateInspectionItem(item.id, e.target.value as DemoInspectionItem['status'])
                          }
                          options={[
                            { value: 'pass', label: 'Pass' },
                            { value: 'attention', label: 'Needs Attention' },
                            { value: 'critical', label: 'Critical Issue' },
                            { value: 'pending', label: 'Pending' },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: GPS Source + Shifts + Defect/Breakdown Reporting */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Foreground GPS Source (Simulated)</h2>
              <DualGPSBadge state={gps.state} />
            </div>
            <div className="tc-ops-surface__body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="tc-supporting-text">
                Driver stream: <strong>{gps.driverStream.connectivity.toUpperCase()}</strong> • ±
                {gps.driverStream.accuracyMeters}m • {gps.driverStream.timestamp}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(
                  [
                    { state: 'dual_consistent', label: 'Dual Consistent' },
                    { state: 'single_source', label: 'Single Source' },
                    { state: 'location_mismatch', label: 'Mismatch' },
                    { state: 'offline', label: 'Offline' },
                  ] as { state: GPSTrackingState; label: string }[]
                ).map((opt) => (
                  <Button
                    key={opt.state}
                    size="sm"
                    variant={gps.state === opt.state ? 'primary' : 'secondary'}
                    onClick={() => setVehicleGPSState(vehicle.id, opt.state)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>
          </section>

          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Today&apos;s Assigned Shifts</h2>
            </div>
            <div className="tc-ops-surface__body">
              {driverTrips.map((t) => (
                <div key={t.id} className="tc-ops-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{t.shift} Shift</div>
                    <div className="tc-supporting-text tc-tabular">
                      {t.scheduledDeparture} – {t.scheduledArrival}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="tc-supporting-text" style={{ fontWeight: 600 }}>
                      {t.status.replace('_', ' ').toUpperCase()}
                    </span>
                    {t.status === 'scheduled' && (
                      <Button
                        size="sm"
                        variant="success"
                        disabled={!isVehicleReady}
                        onClick={() => updateTripStatus(t.id, 'in_progress')}
                      >
                        Start
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Defect, Breakdown &amp; Emergency Preview</h2>
            </div>
            <div className="tc-ops-surface__body">
              <form onSubmit={handleReportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Select
                  label="Report Category"
                  value={reportCategory}
                  onChange={(e) => {
                    setReportCategory(e.target.value as 'technical' | 'breakdown' | 'emergency');
                    setReportFeedback(null);
                  }}
                  options={[
                    { value: 'technical', label: 'Technical / Maintenance Issue' },
                    { value: 'breakdown', label: 'Vehicle Breakdown' },
                    { value: 'emergency', label: 'Emergency Preview (No Live Alert)' },
                  ]}
                />
                <Input
                  label="Summary"
                  value={reportTitle}
                  onChange={(e) => {
                    setReportTitle(e.target.value);
                    if (reportError) setReportError(undefined);
                    if (reportFeedback) setReportFeedback(null);
                  }}
                  placeholder="Describe issue observed while stationary"
                  error={reportError}
                  required
                />
                <Textarea
                  label="Notes"
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  placeholder="Optional location or mechanical details..."
                />
                {reportFeedback && (
                  <Alert variant={reportCategory === 'emergency' ? 'warning' : 'success'}>
                    {reportFeedback}
                  </Alert>
                )}
                <Button
                  type="submit"
                  size="lg"
                  variant={reportCategory === 'emergency' ? 'danger' : 'primary'}
                >
                  {reportCategory === 'emergency' ? 'Log Emergency Preview' : 'Submit Report'}
                </Button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
