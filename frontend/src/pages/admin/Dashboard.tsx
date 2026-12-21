import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DualGPSBadge } from '../../components/data-display';
import { Modal } from '../../components/feedback';
import { Button, Input, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoIncident, DemoVehicle } from '../../types/domain';

export const AdminDashboard: React.FC = () => {
  const {
    trips,
    gpsRecords,
    maintenanceRecords,
    incidents,
    updateIncidentStatus,
    getVehicleReadiness,
  } = useDemoState();

  const [vehicleSearch, setVehicleSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [routeFilter, setRouteFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  const [selectedVehicle, setSelectedVehicle] = useState<DemoVehicle | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<DemoIncident | null>(null);

  const totalVehicles = DEMO_VEHICLES.length;
  const activeVehicles = DEMO_VEHICLES.filter((v) => v.status === 'active').length;
  const availableVehicles = DEMO_VEHICLES.filter((v) => v.status === 'available').length;
  const maintenanceVehicles = DEMO_VEHICLES.filter((v) => v.status === 'maintenance').length;

  const activeTrips = trips.filter((t) => t.status === 'in_progress' || t.status === 'delayed');
  const totalFleetSeats = DEMO_VEHICLES.reduce((sum, v) => sum + v.totalSeats, 0);
  const totalOccupiedSeats = activeTrips.reduce(
    (sum, t) => sum + t.occupiedStudentSeats + t.occupiedFacultySeats,
    0
  );
  const unresolvedIncidents = incidents.filter((i) => i.status !== 'resolved');
  const gpsAnomalies = gpsRecords.filter(
    (g) => g.state === 'location_mismatch' || g.state === 'single_source'
  ).length;

  const filteredVehicles = useMemo(() => {
    const q = vehicleSearch.trim().toLowerCase();
    return DEMO_VEHICLES.filter((v) => {
      const route = DEMO_ROUTES.find((r) => r.id === v.routeId);
      const matchesSearch =
        !q ||
        v.busNumber.toLowerCase().includes(q) ||
        v.registrationNumber.toLowerCase().includes(q) ||
        (route?.name.toLowerCase().includes(q) ?? false);
      const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
      const matchesRoute = routeFilter === 'all' || v.routeId === routeFilter;
      return matchesSearch && matchesStatus && matchesRoute;
    });
  }, [vehicleSearch, statusFilter, routeFilter]);

  const filteredIncidents = useMemo(
    () => incidents.filter((i) => severityFilter === 'all' || i.severity === severityFilter),
    [incidents, severityFilter]
  );

  const standbyEligible = DEMO_VEHICLES.filter(
    (v) => v.status === 'available' && getVehicleReadiness(v.id).ready
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Single-Line Institutional Fleet Ticker */}
      <section className="tc-ticker-bar" aria-label="Fleet status summary">
        <div className="tc-ticker-metrics tc-tabular">
          <div className="tc-ticker-item">
            <strong>{totalVehicles}</strong> <span>Vehicles</span>
          </div>
          <div className="tc-ticker-item">
            <strong>{activeVehicles}</strong> <span>Active</span>
          </div>
          <div className="tc-ticker-item">
            <strong>{availableVehicles}</strong> <span>Standby</span>
          </div>
          <div className="tc-ticker-item">
            <strong>{maintenanceVehicles}</strong> <span>Maintenance</span>
          </div>
          <div className="tc-ticker-item">
            <strong>
              {totalOccupiedSeats}/{totalFleetSeats}
            </strong>{' '}
            <span>Seated</span>
          </div>
          <div className="tc-ticker-item">
            <strong style={{ color: unresolvedIncidents.length > 0 ? 'var(--color-status-danger)' : undefined }}>
              {unresolvedIncidents.length}
            </strong>{' '}
            <span>Open Incidents</span>
          </div>
          <div className="tc-ticker-item">
            <strong style={{ color: gpsAnomalies > 0 ? 'var(--color-status-warning-text)' : undefined }}>
              {gpsAnomalies}
            </strong>{' '}
            <span>GPS Discrepancies</span>
          </div>
        </div>
        <span className="tc-supporting-text">Shared Demonstration Dataset</span>
      </section>

      {/* 65 / 35 Command Center Split */}
      <div className="tc-layout-admin">
        {/* Left: Fleet & Route Monitoring Table */}
        <section className="tc-ops-surface">
          <div className="tc-ops-surface__head">
            <h2 className="tc-ops-surface__title">Active Fleet &amp; Dual GPS Monitoring</h2>
            <span className="tc-supporting-text tc-tabular">{filteredVehicles.length} vehicles</span>
          </div>

          <div
            style={{
              padding: '12px 20px',
              borderBottom: '1px solid var(--color-border-subtle)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '10px',
            }}
          >
            <Input
              placeholder="Search bus, reg, or route..."
              value={vehicleSearch}
              onChange={(e) => setVehicleSearch(e.target.value)}
            />
            <Select
              aria-label="Filter by vehicle status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'active', label: 'Active' },
                { value: 'available', label: 'Standby' },
                { value: 'maintenance', label: 'Maintenance' },
              ]}
            />
            <Select
              aria-label="Filter by route"
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Routes' },
                ...DEMO_ROUTES.map((r) => ({ value: r.id, label: `${r.code} — ${r.name}` })),
              ]}
            />
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="tc-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Occupancy</th>
                  <th>Dual GPS</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((v) => {
                  const route = DEMO_ROUTES.find((r) => r.id === v.routeId);
                  const trip = activeTrips.find((t) => t.vehicleId === v.id);
                  const occ = trip ? trip.occupiedStudentSeats + trip.occupiedFacultySeats : 0;
                  const gps = gpsRecords.find((g) => g.vehicleId === v.id);

                  return (
                    <tr key={v.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{v.busNumber}</div>
                        <div className="tc-supporting-text">{v.registrationNumber}</div>
                      </td>
                      <td>{route ? `${route.code} • ${route.name}` : 'Unassigned'}</td>
                      <td style={{ textTransform: 'capitalize', fontWeight: 500 }}>
                        {v.status === 'maintenance' ? (
                          <span style={{ color: 'var(--color-status-danger)' }}>Maintenance</span>
                        ) : v.status === 'active' ? (
                          <span style={{ color: 'var(--color-status-success)' }}>Active</span>
                        ) : (
                          'Standby'
                        )}
                      </td>
                      <td className="tc-tabular">
                        {occ} / {v.totalSeats}
                      </td>
                      <td>{gps ? <DualGPSBadge state={gps.state} /> : '—'}</td>
                      <td>
                        <Button size="sm" variant="secondary" onClick={() => setSelectedVehicle(v)}>
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Prioritized Operational Queue */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Prioritized Incidents</h2>
              <div style={{ width: '145px', flexShrink: 0 }}>
                <Select
                  aria-label="Filter incidents by severity"
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  options={[
                    { value: 'all', label: 'All Severities' },
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                    { value: 'critical', label: 'Critical' },
                  ]}
                />
              </div>
            </div>
            <div className="tc-ops-surface__body">
              {filteredIncidents.map((inc) => (
                <div key={inc.id} className="tc-ops-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{inc.title}</div>
                    <div className="tc-supporting-text">
                      {inc.severity.toUpperCase()} • {inc.status.toUpperCase()} • {inc.reportedAt}
                    </div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => setSelectedIncident(inc)}>
                    Review
                  </Button>
                </div>
              ))}
            </div>
          </section>

          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Maintenance &amp; Safety Blocks</h2>
            </div>
            <div className="tc-ops-surface__body">
              {maintenanceRecords.map((m) => {
                const v = DEMO_VEHICLES.find((item) => item.id === m.vehicleId);
                return (
                  <div key={m.id} className="tc-ops-row">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '13.5px' }}>
                        {v?.busNumber ?? m.vehicleId}: {m.title}
                      </div>
                      <div className="tc-supporting-text">
                        {m.reportedBy} • {m.status}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: m.severity === 'critical' ? 'var(--color-status-danger)' : 'var(--color-status-warning-text)',
                      }}
                    >
                      {m.severity.toUpperCase()}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Recovery Readiness</h2>
            </div>
            <div className="tc-ops-surface__body" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="tc-supporting-text">
                Standby eligible vehicles:{' '}
                <strong style={{ color: 'var(--color-text-primary)' }}>
                  {standbyEligible.map((v) => `${v.busNumber} (${v.totalSeats} seats)`).join(', ') || 'None'}
                </strong>
              </div>
              <div>
                <Link to="/admin/recovery">
                  <Button size="sm" variant="primary">
                    Open Recovery Screening
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedVehicle)}
        onClose={() => setSelectedVehicle(null)}
        title={selectedVehicle ? `${selectedVehicle.busNumber} — Operational Inspection` : 'Vehicle'}
        footer={
          <Button variant="secondary" onClick={() => setSelectedVehicle(null)}>
            Close
          </Button>
        }
      >
        {selectedVehicle && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
            <div>
              <strong>Registration:</strong> {selectedVehicle.registrationNumber}
            </div>
            <div>
              <strong>Configured Capacity:</strong> {selectedVehicle.totalSeats} total (
              {selectedVehicle.studentSeats} Student / {selectedVehicle.facultySeats} Faculty)
            </div>
            <div>
              <strong>Dispatch Readiness:</strong>{' '}
              {(() => {
                const readiness = getVehicleReadiness(selectedVehicle.id);
                return readiness.ready
                  ? 'Confirmed'
                  : `Blocked${readiness.reason ? ` (${readiness.reason})` : ''}`;
              })()}
            </div>
            <div>
              <strong>Last Preventive Service:</strong> {selectedVehicle.lastServiceDate}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(selectedIncident)}
        onClose={() => setSelectedIncident(null)}
        title={selectedIncident ? selectedIncident.title : 'Incident Review'}
        footer={
          selectedIncident && (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  updateIncidentStatus(selectedIncident.id, 'reviewing');
                  setSelectedIncident(null);
                }}
              >
                Mark Reviewing
              </Button>
              <Button
                variant="success"
                onClick={() => {
                  updateIncidentStatus(selectedIncident.id, 'resolved');
                  setSelectedIncident(null);
                }}
              >
                Mark Resolved
              </Button>
            </>
          )
        }
      >
        {selectedIncident && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p className="tc-body-text">{selectedIncident.description}</p>
            <div className="tc-supporting-text">
              Reported by {selectedIncident.reportedBy} at {selectedIncident.reportedAt}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDashboard;
