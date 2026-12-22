import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Upload } from 'lucide-react';
import { DataImportModal } from '../../components/admin/DataImportModal';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert, Modal } from '../../components/feedback';
import { Badge, Button, Input, Select } from '../../components/ui';
import { adminService, type AdminUserDTO } from '../../services/adminService';
import { isMockApiEnabled } from '../../services/apiClient';
import type { UserRole } from '../../types/auth';

export const AllUsers: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [users, setUsers] = useState<AdminUserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [form, setForm] = useState({
    institutionalId: '',
    displayName: '',
    password: '',
    role: 'student' as UserRole,
    department: '',
    phone: '',
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminService.listUsers();
      setUsers(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesText =
        !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.institutionalId.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesText && matchesRole;
    });
  }, [users, search, roleFilter]);

  const handleToggleStatus = async (u: AdminUserDTO) => {
    setUpdatingUid(u.uid);
    setError(null);
    try {
      const nextStatus = u.status === 'active' ? 'inactive' : 'active';
      const updated = await adminService.updateUserStatus(u.uid, nextStatus);
      setUsers((prev) => prev.map((item) => (item.uid === u.uid ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user status.');
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      const created = await adminService.createUser({
        institutionalId: form.institutionalId.trim().toUpperCase(),
        displayName: form.displayName.trim(),
        password: form.password,
        role: form.role,
        passengerCategory: form.role === 'student' ? 'student' : undefined,
        department: form.department.trim() || undefined,
        phone: form.phone.trim() || undefined,
      });
      setUsers((prev) => [created, ...prev]);
      setShowCreate(false);
      setForm({ institutionalId: '', displayName: '', password: '', role: 'student', department: '', phone: '' });
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create user.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Card
        title={isMock ? 'All Users Directory (Demo)' : 'All Users Directory'}
        subtitle="Manage institutional accounts, roles, and access status"
        action={
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <Button variant="outline" size="sm" leftIcon={<Upload size={14} />} onClick={() => setShowImport(true)}>
              Import CSV/JSON
            </Button>
            <Button variant="primary" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowCreate(true)}>
              Add User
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
            placeholder="Search name or institutional ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={15} />}
          />
          <Select
            aria-label="Filter by user role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Roles' },
              { value: 'student', label: 'Student' },
              { value: 'driver', label: 'Driver' },
              { value: 'incharge', label: 'Bus Incharge' },
              { value: 'admin', label: 'Transport Admin' },
            ]}
          />
        </div>

        {error && (
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <Alert variant="danger">{error}</Alert>
          </div>
        )}

        <DataTable<AdminUserDTO>
          data={filtered}
          rowKey={(u) => u.uid}
          isLoading={loading}
          emptyTitle="No user accounts found"
          emptyDescription="No user accounts match the current filter."
          columns={[
            { key: 'name', header: 'Name', render: (u) => <span style={{ fontWeight: 600 }}>{u.displayName}</span> },
            { key: 'id', header: 'Institutional ID', render: (u) => u.institutionalId },
            { key: 'role', header: 'Role', render: (u) => <Badge variant="info">{u.role}</Badge> },
            { key: 'phone', header: 'Contact', render: (u) => u.phone || '—' },
            {
              key: 'status',
              header: 'Status',
              render: (u) => (
                <StatusBadge label={u.status} tone={u.status === 'active' ? 'success' : 'neutral'} />
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (u) => (
                <Button
                  variant="ghost"
                  size="sm"
                  isLoading={updatingUid === u.uid}
                  onClick={() => handleToggleStatus(u)}
                >
                  {u.status === 'active' ? 'Deactivate' : 'Activate'}
                </Button>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Provision Institutional Account"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setShowCreate(false)} disabled={creating}>
              Cancel
            </Button>
            <Button type="submit" form="create-user-form" variant="primary" isLoading={creating}>
              Create Account
            </Button>
          </div>
        }
      >
        <form id="create-user-form" onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {createError && <Alert variant="danger">{createError}</Alert>}
          <Input
            label="Institutional ID"
            required
            placeholder="e.g. 22A51A0501 or DRV002"
            value={form.institutionalId}
            onChange={(e) => setForm((f) => ({ ...f, institutionalId: e.target.value }))}
          />
          <Input
            label="Full Name"
            required
            placeholder="e.g. Sai Kiran"
            value={form.displayName}
            onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
          />
          <Input
            label="Initial Password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          />
          <Select
            label="Role"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as UserRole }))}
            options={[
              { value: 'student', label: 'Student' },
              { value: 'driver', label: 'Driver' },
              { value: 'incharge', label: 'Bus Incharge' },
              { value: 'admin', label: 'Transport Admin' },
            ]}
          />
          <Input
            label="Department"
            placeholder="e.g. CSE"
            value={form.department}
            onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
          />
          <Input
            label="Phone Number"
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
        </form>
      </Modal>

      <DataImportModal
        isOpen={showImport}
        onClose={() => setShowImport(false)}
        entityType="users"
        onImported={loadUsers}
      />
    </>
  );
};

export default AllUsers;
