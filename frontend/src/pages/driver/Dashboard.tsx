import React, { useState } from 'react';
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  ClipboardCheck,
  Navigation,
  Play,
  Square,
  Wrench,
} from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, DualGPSBadge, StatCard, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import type { GPSTrackingState } from '../../types/domain';

export const DriverDashboard: React.FC = () => {
  const {
    trips,
    gpsRecords,
    bus07Inspection,
    maintenanceRecords,
    updateInspectionItem,
    updateTripStatus,
    setVehicleGPSState,
    addDemoIncident,
    addDemoMaintenance,
  } = useDemoState();

  const [reportCategory, setReportCategory] = useState<'technical' | 'breakdown' | 'emergency'>('technical');
  const [reportTitle, setReportTitle] = useState('');
  const [reportNotes, setReportNotes] = useState('');
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);

  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const route = DEMO_ROUTES.find((r) => r.id === vehicle.routeId)!;
  const driverTrips = trips.filter((t) => t.vehicleId === vehicle.id);
  const morningTrip = driverTrips.find((t) => t.shift === 'Morning')!;
  const gps = gpsRecords.find((g) => g.vehicleId === vehicle.id)!;
  const vehicleMaintenance = maintenanceRecords.filter((m) => m.vehicleId === vehicle.id);

  const incompleteMandatory = bus07Inspection.some(
    (item) => item.mandatory && (item.status === 'pending' || item.status === 'critical')
  );
  const hasCriticalMaintenance = vehicleMaintenance.some(
    (m) => m.severity === 'critical' && m.status !== 'resolved'
  );
  const isVehicleReady = !incompleteMandatory && !hasCriticalMaintenance;

  const handleReportSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reportTitle.trim()) return;

    if (reportCategory === 'technical') {
      addDemoMaintenance({
        vehicleId: vehicle.id,
        title: reportTitle.trim(),
        severity: 'moderate',
        reportedBy: 'Driver (DRV-107)',
      });
      setReportFeedback('Demonstration technical maintenance record added locally.');
    } else {
      addDemoIncident({
        vehicleId: vehicle.id,
        tripId: morningTrip.id,
        routeId: route.id,
        type: reportCategory,
        severity: reportCategory === 'emergency' ? 'critical' : 'high',
        title: reportTitle.trim(),
        description: reportNotes.trim() || 'Submitted from Driver Dashboard demo preview.',
        reportedBy: 'Driver (DRV-107)',
      });
      setReportFeedback(
        reportCategory === 'emergency'
          ? 'Demonstration emergency preview logged locally. No actual emergency alert was transmitted.'
          : 'Demonstration breakdown report logged locally.'
      );
    }

    setReportTitle('');
    setReportNotes('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="warning" title="Stationary Use & Demonstration Notice">
        Manual controls are designed for safe stationary vehicle conditions only. All trip,
        inspection, GPS, and emergency controls operate on synthetic demonstration data.
      </Alert>

      <ResponsiveGrid columns={4}>
        <StatCard
          label="Assigned Vehicle"
          value={vehicle.busNumber}
          meta={`${vehicle.registrationNumber} • ${vehicle.totalSeats} seats`}
          tone="info"
          icon={<Bus size={20} />}
        />
        <StatCard
          label="Vehicle Readiness"
          value={isVehicleReady ? 'Ready' : 'Blocked'}
          meta={
            isVehicleReady
              ? 'All mandatory checks passed'
              : 'Resolve critical/pending inspection items'
          }
          tone={isVehicleReady ? 'success' : 'danger'}
          icon={<ClipboardCheck size={20} />}
        />
        <StatCard
          label="Morning Trip Status"
          value={morningTrip.status.replace('_', ' ').toUpperCase()}
          meta={`${morningTrip.scheduledDeparture} → ${morningTrip.estimatedArrival}`}
          tone={morningTrip.status === 'in_progress' ? 'success' : 'info'}
          icon={<Play size={20} />}
        />
        <StatCard
          label="GPS Sharing (Demo)"
          value={gps.driverStream.connectivity === 'online' ? 'Active' : 'Offline'}
          meta={`Accuracy ±${gps.driverStream.accuracyMeters}m`}
          tone={gps.driverStream.connectivity === 'online' ? 'success' : 'danger'}
          icon={<Navigation size={20} />}
        />
      </ResponsiveGrid>

      <ResponsiveGrid columns={2}>
        <Card
          title="Pre-Trip Vehicle Inspection Checklist"
          subtitle="Toggle item status to test safety gating for trip start."
          action={
            <StatusBadge
              label={isVehicleReady ? 'Safety Gate: Passed' : 'Safety Gate: Blocked'}
              tone={isVehicleReady ? 'success' : 'danger'}
            />
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {bus07Inspection.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--space-3)',
                  padding: '8px 12px',
                  border: '1px solid var(--color-border-subtle)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 500, fontSize: '13.5px' }}>{item.label}</div>
                  <div className="tc-supporting-text">{item.category}</div>
                </div>
                <select
                  aria-label={`Inspection status for ${item.label}`}
                  className="tc-select"
                  style={{ width: '130px', height: '34px' }}
                  value={item.status}
                  onChange={(e) =>
                    updateInspectionItem(
                      item.id,
                      e.target.value as 'pass' | 'attention' | 'critical' | 'pending'
                    )
                  }
                >
                  <option value="pass">Pass</option>
                  <option value="attention">Attention</option>
                  <option value="critical">Critical Issue</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            ))}
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <Card
            title="Today's Trips & Stationary Controls"
            subtitle={`Route ${route.code}: ${route.name}`}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {driverTrips.map((trip) => (
                <div
                  key={trip.id}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-control)',
                    border: '1px solid var(--color-border-default)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{trip.shift} Trip</div>
                    <div className="tc-supporting-text">
                      {trip.scheduledDeparture} – {trip.scheduledArrival}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <StatusBadge
                      label={trip.status.replace('_', ' ')}
                      tone={
                        trip.status === 'in_progress'
                          ? 'success'
                          : trip.status === 'completed'
                            ? 'neutral'
                            : 'info'
                      }
                    />
                    {trip.status !== 'in_progress' && trip.status !== 'completed' && (
                      <Button
                        size="sm"
                        variant="success"
                        disabled={!isVehicleReady}
                        leftIcon={<Play size={14} />}
                        onClick={() => updateTripStatus(trip.id, 'in_progress')}
                      >
                        Start Trip
                      </Button>
                    )}
                    {trip.status === 'in_progress' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<Square size={14} />}
                        onClick={() => updateTripStatus(trip.id, 'completed')}
                      >
                        End Trip
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {!isVehicleReady && (
                <Alert variant="danger" title="Trip Start Blocked">
                  Complete all mandatory pre-trip inspections and resolve critical issues before
                  starting a trip.
                </Alert>
              )}
            </div>
          </Card>

          <Card
            title="GPS Status Simulation (Demo)"
            subtitle="Simulated tracking states without real browser geolocation."
            action={<DualGPSBadge state={gps.state} />}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {(
                [
                  { state: 'dual_consistent', label: 'Dual Consistent' },
                  { state: 'single_source', label: 'Single Source' },
                  { state: 'location_mismatch', label: 'Location Mismatch' },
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
          </Card>
        </div>
      </ResponsiveGrid>

      <ResponsiveGrid columns={2}>
        <Card
          title="Issue, Breakdown & Emergency Reporting (Preview)"
          subtitle="Emergency preview logs locally; no real alert is transmitted."
        >
          <form
            onSubmit={handleReportSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
          >
            <Select
              label="Report Type"
              value={reportCategory}
              onChange={(e) =>
                setReportCategory(e.target.value as 'technical' | 'breakdown' | 'emergency')
              }
              options={[
                { value: 'technical', label: 'Technical / Maintenance Issue' },
                { value: 'breakdown', label: 'Vehicle Breakdown Report' },
                { value: 'emergency', label: 'Emergency Preview (Simulated Only)' },
              ]}
            />
            <Input
              label="Summary Title"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              placeholder="e.g. Coolant temperature warning indicator"
              required
            />
            <Textarea
              label="Details"
              value={reportNotes}
              onChange={(e) => setReportNotes(e.target.value)}
              placeholder="Describe the condition observed while stationary..."
            />
            {reportFeedback && (
              <Alert variant={reportCategory === 'emergency' ? 'warning' : 'success'}>
                {reportFeedback}
              </Alert>
            )}
            <Button
              type="submit"
              variant={reportCategory === 'emergency' ? 'danger' : 'primary'}
              leftIcon={
                reportCategory === 'emergency' ? <AlertTriangle size={16} /> : <Wrench size={16} />
              }
            >
              Submit {reportCategory === 'emergency' ? 'Emergency Preview' : 'Report'}
            </Button>
          </form>
        </Card>

        <Card
          title="Maintenance Reminders & Assigned Stops"
          subtitle={`Next scheduled service in ${vehicle.nextServiceKm} km`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {vehicleMaintenance.map((mnt) => (
              <div
                key={mnt.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-control)',
                  border: '1px solid var(--color-border-default)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{mnt.title}</div>
                  <div className="tc-supporting-text">
                    {mnt.reportedBy} • {mnt.reportedAt}
                  </div>
                </div>
                <StatusBadge
                  label={mnt.severity}
                  tone={mnt.severity === 'critical' ? 'danger' : 'warning'}
                />
              </div>
            ))}
            <div className="tc-supporting-text" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="var(--color-status-success)" />
              <span>Route {route.code} stops: {route.stops.map((s) => s.name).join(' → ')}</span>
            </div>
          </div>
        </Card>
      </ResponsiveGrid>
    </div>
  );
};

export default DriverDashboard;
