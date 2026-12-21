import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Badge, Button, Input, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07 } from '../../data/demoData';
import type { DemoPassenger } from '../../types/domain';

export const PassengerList: React.FC = () => {
  const { attendance, recordDemoBoarding } = useDemoState();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEMO_PASSENGERS_BUS_07.filter((p) => {
      const matchesText =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.institutionalId.toLowerCase().includes(q) ||
        p.stopName.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'all' || p.passengerType === roleFilter;
      return matchesText && matchesRole;
    });
  }, [search, roleFilter]);

  const handleBoard = (p: DemoPassenger) => {
    const res = recordDemoBoarding(p.id, p.name, p.passengerType, 'qr_preview');
    setFeedback({ tone: res.ok ? 'success' : 'danger', text: res.message });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {feedback && <Alert variant={feedback.tone}>{feedback.text}</Alert>}

      <Card
        title="Bus 07 Passenger Manifest"
        subtitle="Scoped strictly to passengers assigned to Bus 07 (Route R-04)."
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
            placeholder="Search name, ID, or stop..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={15} />}
          />
          <Select
            aria-label="Filter by passenger type"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Passengers (Student & Faculty)' },
              { value: 'student', label: 'Students Only' },
              { value: 'faculty', label: 'Faculty Only' },
            ]}
          />
        </div>

        <DataTable<DemoPassenger>
          data={filtered}
          rowKey={(p) => p.id}
          columns={[
            {
              key: 'name',
              header: 'Passenger',
              render: (p) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div className="tc-supporting-text">{p.department}</div>
                </div>
              ),
            },
            { key: 'id', header: 'ID / Roll No', render: (p) => p.institutionalId },
            {
              key: 'type',
              header: 'Category',
              render: (p) => (
                <Badge variant={p.passengerType === 'faculty' ? 'info' : 'neutral'}>
                  {p.passengerType}
                </Badge>
              ),
            },
            { key: 'stop', header: 'Boarding Stop', render: (p) => p.stopName },
            {
              key: 'status',
              header: 'Boarding Status',
              render: (p) => {
                const boarded = attendance.some((a) => a.passengerId === p.id && a.vehicleId === 'veh-07');
                return boarded ? (
                  <StatusBadge label="Boarded" tone="success" />
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => handleBoard(p)}>
                    Mark Boarded
                  </Button>
                );
              },
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default PassengerList;
