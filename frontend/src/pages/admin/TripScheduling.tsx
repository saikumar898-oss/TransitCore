import React, { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Plus } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert, Modal } from '../../components/feedback';
import { Button, Input, Select } from '../../components/ui';
import { adminService, type AdminUserDTO, type FleetVehicleDTO } from '../../services/adminService';
import { isMockApiEnabled } from '../../services/apiClient';
import {
  routeTripService,
  type AssignmentDTO,
  type RouteDTO,
  type TripDTO,
} from '../../services/routeTripService';

export const TripScheduling: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [trips, setTrips] = useState<TripDTO[]>([]);
  const [assignments, setAssignments] = useState<AssignmentDTO[]>([]);
  const [vehicles, setVehicles] = useState<FleetVehicleDTO[]>([]);
  const [routes, setRoutes] = useState<RouteDTO[]>([]);
  const [drivers, setDrivers] = useState<AdminUserDTO[]>([]);
  const [incharges, setIncharges] = useState<AdminUserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showAssign, setShowAssign] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const [assignForm, setAssignForm] = useState({
    vehicleId: '',
    routeId: '',
    driverUid: '',
    inchargeUid: '',
    effectiveDate: new Date().toISOString().slice(0, 10),
    shift: 'morning' as 'morning' | 'evening',
  });
  const [scheduleForm, setScheduleForm] = useState({
    assignmentId: '',
    serviceDate: new Date().toISOString().slice(0, 10),
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [tripList, asgnList, vehList, routeList, drvList, incList] = await Promise.all([
        routeTripService.listTrips(),
        routeTripService.listAssignments(),
        adminService.listVehicles(),
        routeTripService.listRoutes(),
        adminService.listUsers({ role: 'driver' }),
        adminService.listUsers({ role: 'incharge' }),
      ]);
      setTrips(tripList);
      setAssignments(asgnList);
      setVehicles(vehList);
      setRoutes(routeList);
      setDrivers(drvList);
      setIncharges(incList);
      setAssignForm((f) => ({
        ...f,
        vehicleId: f.vehicleId || vehList[0]?.vehicleId || '',
        routeId: f.routeId || routeList[0]?.routeId || '',
        driverUid: f.driverUid || drvList[0]?.uid || '',
        inchargeUid: f.inchargeUid || incList[0]?.uid || '',
      }));
      setScheduleForm((f) => ({
        ...f,
        assignmentId: f.assignmentId || asgnList[0]?.assignmentId || '',
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load trip scheduling data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setBusy(true);
    try {
      const created = await routeTripService.createAssignment(assignForm);
      setAssignments((prev) => [created, ...prev]);
      setScheduleForm((f) => ({ ...f, assignmentId: created.assignmentId }));
      setShowAssign(false);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to create assignment.');
    } finally {
      setBusy(false);
    }
  };

  const handleScheduleTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setBusy(true);
    try {
      const created = await routeTripService.scheduleTrip(
        scheduleForm.assignmentId,
        scheduleForm.serviceDate,
        false
      );
      setTrips((prev) => [created, ...prev]);
      setShowSchedule(false);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to schedule trip.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Card
        title={isMock ? 'Daily Trip Scheduling (Demo)' : 'Daily Trip Scheduling'}
        subtitle="Assigned vehicles, routes, shifts, and live trip statuses"
        action={
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <Button variant="outline" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowAssign(true)}>
              New Assignment
            </Button>
            <Button variant="primary" size="sm" leftIcon={<CalendarPlus size={14} />} onClick={() => setShowSchedule(true)}>
              Schedule Trip
            </Button>
          </div>
        }
        flush={!error}
      >
        {error && (
          <div style={{ padding: 'var(--space-4)' }}>
            <Alert variant="danger">{error}</Alert>
          </div>
        )}
        <DataTable<TripDTO>
          data={trips}
          rowKey={(t) => t.tripId}
          isLoading={loading}
          emptyTitle="No trips scheduled"
          emptyDescription="Create an assignment and schedule a trip."
          columns={[
            {
              key: 'vehicle',
              header: 'Vehicle',
              render: (t) => vehicles.find((v) => v.vehicleId === t.vehicleId)?.busNumber ?? t.vehicleId,
            },
            {
              key: 'route',
              header: 'Route',
              render: (t) => {
                const r = routes.find((item) => item.routeId === t.routeId);
                return r ? `${r.code} — ${r.name}` : t.routeId;
              },
            },
            { key: 'shift', header: 'Shift', render: (t) => t.shift },
            { key: 'date', header: 'Service Date', render: (t) => t.serviceDate },
            {
              key: 'ready',
              header: 'Inspection',
              render: (t) => (
                <StatusBadge
                  label={t.readinessConfirmed ? 'Verified' : 'Pending'}
                  tone={t.readinessConfirmed ? 'success' : 'warning'}
                />
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (t) => (
                <StatusBadge
                  label={t.status.replace('_', ' ')}
                  tone={t.status === 'in_progress' ? 'success' : t.status === 'completed' ? 'neutral' : 'info'}
                />
              ),
            },
          ]}
        />
      </Card>

      <Modal
        isOpen={showAssign}
        onClose={() => setShowAssign(false)}
        title="Create Vehicle & Staff Assignment"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setShowAssign(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" form="create-assignment-form" variant="primary" isLoading={busy}>
              Save Assignment
            </Button>
          </div>
        }
      >
        <form id="create-assignment-form" onSubmit={handleCreateAssignment} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <Select
            label="Vehicle"
            value={assignForm.vehicleId}
            onChange={(e) => setAssignForm((f) => ({ ...f, vehicleId: e.target.value }))}
            options={vehicles.map((v) => ({ value: v.vehicleId, label: `${v.busNumber} (${v.registrationNumber})` }))}
          />
          <Select
            label="Route"
            value={assignForm.routeId}
            onChange={(e) => setAssignForm((f) => ({ ...f, routeId: e.target.value }))}
            options={routes.map((r) => ({ value: r.routeId, label: `${r.code} — ${r.name}` }))}
          />
          <Select
            label="Driver"
            value={assignForm.driverUid}
            onChange={(e) => setAssignForm((f) => ({ ...f, driverUid: e.target.value }))}
            options={drivers.map((d) => ({ value: d.uid, label: `${d.displayName} (${d.institutionalId})` }))}
          />
          <Select
            label="Bus Incharge"
            value={assignForm.inchargeUid}
            onChange={(e) => setAssignForm((f) => ({ ...f, inchargeUid: e.target.value }))}
            options={incharges.map((i) => ({ value: i.uid, label: `${i.displayName} (${i.institutionalId})` }))}
          />
          <Input
            label="Effective Date"
            type="date"
            required
            value={assignForm.effectiveDate}
            onChange={(e) => setAssignForm((f) => ({ ...f, effectiveDate: e.target.value }))}
          />
          <Select
            label="Shift"
            value={assignForm.shift}
            onChange={(e) => setAssignForm((f) => ({ ...f, shift: e.target.value as 'morning' | 'evening' }))}
            options={[
              { value: 'morning', label: 'Morning' },
              { value: 'evening', label: 'Evening' },
            ]}
          />
        </form>
      </Modal>

      <Modal
        isOpen={showSchedule}
        onClose={() => setShowSchedule(false)}
        title="Schedule Daily Trip"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setShowSchedule(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" form="schedule-trip-form" variant="primary" isLoading={busy}>
              Schedule Trip
            </Button>
          </div>
        }
      >
        <form id="schedule-trip-form" onSubmit={handleScheduleTrip} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <Select
            label="Assignment"
            value={scheduleForm.assignmentId}
            onChange={(e) => setScheduleForm((f) => ({ ...f, assignmentId: e.target.value }))}
            options={assignments.map((a) => {
              const v = vehicles.find((item) => item.vehicleId === a.vehicleId);
              const r = routes.find((item) => item.routeId === a.routeId);
              return {
                value: a.assignmentId,
                label: `${v?.busNumber ?? a.vehicleId} • ${r?.code ?? a.routeId} (${a.shift})`,
              };
            })}
          />
          <Input
            label="Service Date"
            type="date"
            required
            value={scheduleForm.serviceDate}
            onChange={(e) => setScheduleForm((f) => ({ ...f, serviceDate: e.target.value }))}
          />
        </form>
      </Modal>
    </>
  );
};

export default TripScheduling;
