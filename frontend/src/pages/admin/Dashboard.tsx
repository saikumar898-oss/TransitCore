import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  Bus,
  CheckCircle2,
  Search,
  Sparkles,
  Users,
  Wrench,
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
import { Alert, Modal } from '../../components/feedback';
import { Badge, Button, Input, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';
import type { DemoIncident, DemoVehicle } from '../../types/domain';

export const AdminDashboard: React.FC = () => {
  const { trips, gpsRecords, attendance, maintenanceRecords, incidents, updateIncidentStatus } =
    useDemoState();

  const [vehicleSearch, setVehicleSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [routeFilter, setRouteFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  const [selectedVehicle, setSelectedVehicle] = useState<DemoVehicle | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<DemoIncident | null>(null);

  // Calculated dynamically from centralized demo state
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

  const filteredIncidents = useMemo(() => {
    return incidents.filter((i) => severityFilter === 'all' || i.severity === severityFilter);
  }, [incidents, severityFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="info" title="Transportation Command Centre (Demonstration Data)">
        All fleet totals, occupancy metrics, Dual GPS states, and incident timelines below are
        computed dynamically from the shared TransitCore demonstration dataset.
      </Alert>

      <ResponsiveGrid columns={4}>
        <StatCard
          label="Total Fleet Vehicles"
          value={totalVehicles}
          meta={`${activeVehicles} active • ${availableVehicles} standby • ${maintenanceVehicles} maintenance`}
          tone="info"
          icon={<Bus size={20} />}
        />
        <StatCard
          label="Active Trips"
          value={activeTrips.length}
          meta={`${trips.filter((t) => t.status === 'delayed').length} delayed`}
          tone={trips.some((t) => t.status === 'delayed') ? 'warning' : 'success'}
          icon={<CheckCircle2 size={20} />}
        />
        <StatCard
          label="Fleet Occupancy"
          value={`${totalOccupiedSeats} / ${totalFleetSeats}`}
          meta={`${attendance.length} recent boarding records`}
          tone="success"
          icon={<Users size={20} />}
        />
        <StatCard
          label="Unresolved Incidents"
          value={unresolvedIncidents.length}
          meta={`${maintenanceRecords.filter((m) => m.status === 'open').length} open maintenance`}
          tone={unresolvedIncidents.length > 0 ? 'danger' : 'neutral'}
          icon={<AlertOctagon size={20} />}
        />
      </ResponsiveGrid>

      <Card
        title="Vehicle-Wise Transport Overview"
        subtitle="Filter by bus number, operational status, or assigned route."
        action={
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <Link to="/admin/recovery">
              <Button variant="primary" size="sm" leftIcon={<Sparkles size={14} />}>
                Intelligent Recovery
              </Button>
            </Link>
            <Link to="/admin/gps-verification">
              <Button variant="secondary" size="sm" rightIcon={<ArrowRight size={14} />}>
                GPS Verification
              </Button>
            </Link>
          </div>
        }
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 'var(--space-3)',
            marginBottom: 'var(--space-4)',
          }}
        >
          <Input
            placeholder="Search bus or route..."
            value={vehicleSearch}
            onChange={(e) => setVehicleSearch(e.target.value)}
            leftIcon={<Search size={15} />}
          />
          <Select
            aria-label="Filter by vehicle status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'available', label: 'Available (Standby)' },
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

        <DataTable<DemoVehicle>
          data={filteredVehicles}
          rowKey={(v) => v.id}
          columns={[
            {
              key: 'bus',
              header: 'Vehicle',
              render: (v) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{v.busNumber}</div>
                  <div className="tc-supporting-text">{v.registrationNumber}</div>
                </div>
              ),
            },
            {
              key: 'route',
              header: 'Route',
              render: (v) => {
                const r = DEMO_ROUTES.find((item) => item.id === v.routeId);
                return r ? `${r.code} • ${r.name}` : 'Unassigned';
              },
            },
            {
              key: 'status',
              header: 'Status',
              render: (v) => (
                <StatusBadge
                  label={v.status}
                  tone={
                    v.status === 'active'
                      ? 'success'
                      : v.status === 'available'
                        ? 'info'
                        : 'warning'
                  }
                />
              ),
            },
            {
              key: 'occupancy',
              header: 'Occupancy',
              render: (v) => {
                const trip = activeTrips.find((t) => t.vehicleId === v.id);
                const occ = trip ? trip.occupiedStudentSeats + trip.occupiedFacultySeats : 0;
                return (
                  <div style={{ minWidth: '140px' }}>
                    <ProgressBar value={occ} max={v.totalSeats} showValue />
                  </div>
                );
              },
            },
            {
              key: 'gps',
              header: 'Dual GPS State',
              render: (v) => {
                const g = gpsRecords.find((item) => item.vehicleId === v.id);
                return g ? <DualGPSBadge state={g.state} /> : <Badge>No Stream</Badge>;
              },
            },
            {
              key: 'action',
              header: 'Details',
              render: (v) => (
                <Button size="sm" variant="secondary" onClick={() => setSelectedVehicle(v)}>
                  Inspect
                </Button>
              ),
            },
          ]}
        />
      </Card>

      <ResponsiveGrid columns={2}>
        <Card
          title="Incidents & Route Disruptions"
          subtitle="Review active delays, traffic disruptions, and breakdowns."
          action={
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
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {filteredIncidents.map((inc) => (
              <div
                key={inc.id}
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-control)',
                  border: '1px solid var(--color-border-default)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{inc.title}</div>
                  <div className="tc-supporting-text">
                    {inc.reportedBy} • {inc.reportedAt} • {inc.severity.toUpperCase()}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <StatusBadge
                    label={inc.status}
                    tone={
                      inc.status === 'resolved'
                        ? 'success'
                        : inc.status === 'reviewing'
                          ? 'warning'
                          : 'danger'
                    }
                  />
                  <Button size="sm" variant="secondary" onClick={() => setSelectedIncident(inc)}>
                    Review
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Maintenance Requests & Recent Activity"
          action={
            <Link to="/admin/maintenance">
              <Button size="sm" variant="ghost" leftIcon={<Wrench size={14} />}>
                Maintenance
              </Button>
            </Link>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {maintenanceRecords.map((m) => {
              const v = DEMO_VEHICLES.find((item) => item.id === m.vehicleId);
              return (
                <div
                  key={m.id}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-control)',
                    border: '1px solid var(--color-border-default)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13.5px' }}>
                      {v?.busNumber ?? m.vehicleId}: {m.title}
                    </div>
                    <div className="tc-supporting-text">
                      {m.reportedBy} • {m.reportedAt}
                    </div>
                  </div>
                  <StatusBadge
                    label={m.severity}
                    tone={m.severity === 'critical' ? 'danger' : 'warning'}
                  />
                </div>
              );
            })}
          </div>
        </Card>
      </ResponsiveGrid>

      <Modal
        isOpen={Boolean(selectedVehicle)}
        onClose={() => setSelectedVehicle(null)}
        title={selectedVehicle ? `${selectedVehicle.busNumber} — Vehicle Details` : 'Vehicle Details'}
        footer={
          <Button variant="secondary" onClick={() => setSelectedVehicle(null)}>
            Close
          </Button>
        }
      >
        {selectedVehicle && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div>
              <strong>Registration:</strong> {selectedVehicle.registrationNumber}
            </div>
            <div>
              <strong>Configured Capacity:</strong> {selectedVehicle.totalSeats} total (
              {selectedVehicle.studentSeats} student + {selectedVehicle.facultySeats} faculty)
            </div>
            <div>
              <strong>Readiness Confirmed:</strong>{' '}
              {selectedVehicle.readinessConfirmed ? 'Yes' : 'No (Blocked for Dispatch)'}
            </div>
            <div>
              <strong>Last Service:</strong> {selectedVehicle.lastServiceDate}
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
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
