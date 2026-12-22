import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Upload } from 'lucide-react';
import { DataImportModal } from '../../components/admin/DataImportModal';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert, Modal } from '../../components/feedback';
import { Button, Input, Select } from '../../components/ui';
import { DEMO_ROUTES } from '../../data/demoData';
import { adminService, type FleetVehicleDTO } from '../../services/adminService';
import { isMockApiEnabled } from '../../services/apiClient';

export const FleetManagement: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [vehicles, setVehicles] = useState<FleetVehicleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showCreate, setShowCreate] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [form, setForm] = useState({
    busNumber: '',
    registrationNumber: '',
    routeId: '',
    totalSeats: '70',
    studentSeats: '60',
    facultySeats: '10',
  });

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminService.listVehicles();
      setVehicles(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load fleet vehicles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesText =
        !q || v.busNumber.toLowerCase().includes(q) || v.registrationNumber.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
      return matchesText && matchesStatus;
    });
  }, [vehicles, search, statusFilter]);

  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      const created = await adminService.createVehicle({
        busNumber: form.busNumber.trim(),
        registrationNumber: form.registrationNumber.trim().toUpperCase(),
        routeId: form.routeId.trim() || undefined,
        totalSeats: Number(form.totalSeats),
        studentSeats: Number(form.studentSeats),
        facultySeats: Number(form.facultySeats),
      });
      setVehicles((prev) => [created, ...prev]);
      setShowCreate(false);
      setForm({ busNumber: '', registrationNumber: '', routeId: '', totalSeats: '70', studentSeats: '60', facultySeats: '10' });
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to register vehicle.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Card
        title={isMock ? 'Fleet Management (Demo)' : 'Fleet Management'}
        subtitle="Vehicle registration, configurable capacities, and dispatch readiness"
        action={
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <Button variant="outline" size="sm" leftIcon={<Upload size={14} />} onClick={() => setShowImport(true)}>
              Import CSV/JSON
            </Button>
            <Button variant="primary" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowCreate(true)}>
              Add Vehicle
            </Button>
          </div>
        }
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 'var(--space-3)',
            marginBottom: 'var(--space-4)',
          }}
        >
          <Input
            placeholder="Search bus number or registration..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
              { value: 'breakdown', label: 'Breakdown' },
            ]}
          />
        </div>

        {error && (
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <Alert variant="danger">{error}</Alert>
          </div>
        )}

        <DataTable<FleetVehicleDTO>
          data={filtered}
          rowKey={(v) => v.vehicleId}
          isLoading={loading}
          emptyTitle="No fleet vehicles found"
          emptyDescription="No fleet vehicles match the current filter."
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
                return r ? `${r.code} — ${r.name}` : v.routeId || 'Unassigned';
              },
            },
            {
              key: 'cap',
              header: 'Configured Capacity',
              render: (v) => `${v.totalSeats} (${v.studentSeats} Stu / ${v.facultySeats} Fac)`,
            },
            {
              key: 'ready',
              header: 'Dispatch Gate',
              render: (v) => (
                <StatusBadge
                  label={v.readinessConfirmed ? 'Ready' : 'Blocked'}
                  tone={v.readinessConfirmed ? 'success' : 'danger'}
                />
              ),
            },
            {
              key: 'status',
              header: 'Operational Status',
              render: (v) => (
                <StatusBadge
                  label={v.status}
                  tone={
                    v.status === 'active'
                      ? 'success'
                      : v.status === 'available'
                        ? 'info'
                        : v.status === 'breakdown'
                          ? 'danger'
                          : 'warning'
                  }
                />
              ),
            },
          ]}
        />
      </Card>

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Register Fleet Vehicle"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setShowCreate(false)} disabled={creating}>
              Cancel
            </Button>
            <Button type="submit" form="create-vehicle-form" variant="primary" isLoading={creating}>
              Register Vehicle
            </Button>
          </div>
        }
      >
        <form id="create-vehicle-form" onSubmit={handleCreateVehicle} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {createError && <Alert variant="danger">{createError}</Alert>}
          <Input
            label="Bus Number"
            required
            placeholder="e.g. Bus 08"
            value={form.busNumber}
            onChange={(e) => setForm((f) => ({ ...f, busNumber: e.target.value }))}
          />
          <Input
            label="Registration Number"
            required
            placeholder="e.g. AP30TE0808"
            value={form.registrationNumber}
            onChange={(e) => setForm((f) => ({ ...f, registrationNumber: e.target.value }))}
          />
          <Input
            label="Route ID (Optional)"
            placeholder="e.g. R001"
            value={form.routeId}
            onChange={(e) => setForm((f) => ({ ...f, routeId: e.target.value }))}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-2)' }}>
            <Input
              label="Total Seats"
              type="number"
              required
              min={1}
              value={form.totalSeats}
              onChange={(e) => setForm((f) => ({ ...f, totalSeats: e.target.value }))}
            />
            <Input
              label="Student Seats"
              type="number"
              required
              min={0}
              value={form.studentSeats}
              onChange={(e) => setForm((f) => ({ ...f, studentSeats: e.target.value }))}
            />
            <Input
              label="Faculty Seats"
              type="number"
              required
              min={0}
              value={form.facultySeats}
              onChange={(e) => setForm((f) => ({ ...f, facultySeats: e.target.value }))}
            />
          </div>
        </form>
      </Modal>

      <DataImportModal
        isOpen={showImport}
        onClose={() => setShowImport(false)}
        entityType="vehicles"
        onImported={loadVehicles}
      />
    </>
  );
};

export default FleetManagement;
