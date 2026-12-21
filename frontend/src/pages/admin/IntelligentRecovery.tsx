import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import type { DemoVehicle } from '../../types/domain';

export const IntelligentRecovery: React.FC = () => {
  const { trips, getVehicleReadiness } = useDemoState();
  const [affectedVehicleId, setAffectedVehicleId] = useState('veh-07');
  const [approvedReplacementId, setApprovedReplacementId] = useState<string | null>(null);

  const affectedVehicle = DEMO_VEHICLES.find((v) => v.id === affectedVehicleId) ?? DEMO_VEHICLES[0];
  const affectedTrip = trips.find((t) => t.vehicleId === affectedVehicle.id && t.shift === 'Morning');
  const affectedPassengerCount = affectedTrip
    ? affectedTrip.occupiedStudentSeats + affectedTrip.occupiedFacultySeats
    : 0;

  const candidates = DEMO_VEHICLES.filter((v) => v.id !== affectedVehicle.id).map((v) => {
    const isAvailable = v.status === 'available';
    const readiness = getVehicleReadiness(v.id);
    const isReady = readiness.ready;
    const hasCapacity = v.totalSeats >= affectedPassengerCount;
    const eligible = isAvailable && isReady && hasCapacity;

    let reason = 'Eligible for immediate standby dispatch';
    if (!isReady) reason = `Blocked: ${readiness.reason ?? 'unresolved safety or maintenance issue'}`;
    else if (!isAvailable) reason = `Unavailable: currently ${v.status}`;
    else if (!hasCapacity) reason = `Insufficient capacity (${v.totalSeats} < ${affectedPassengerCount} passengers)`;

    return { vehicle: v, eligible, reason };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="info" title="Deterministic Rule-Based Recovery Screening (Demo)">
        Replacement vehicle eligibility is evaluated strictly using deterministic safety,
        readiness, availability, and passenger capacity rules. Administrative approval is required
        before dispatch.
      </Alert>

      <Card
        title="Affected Trip & Passenger Count"
        action={
          <div style={{ minWidth: '220px' }}>
            <Select
              aria-label="Select affected vehicle"
              value={affectedVehicleId}
              onChange={(e) => {
                setAffectedVehicleId(e.target.value);
                setApprovedReplacementId(null);
              }}
              options={DEMO_VEHICLES.map((v) => ({
                value: v.id,
                label: `${v.busNumber} (${v.registrationNumber})`,
              }))}
            />
          </div>
        }
      >
        <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
          <div>
            <div className="tc-supporting-text">Selected Vehicle</div>
            <div style={{ fontWeight: 700 }}>{affectedVehicle.busNumber}</div>
          </div>
          <div>
            <div className="tc-supporting-text">Passengers Requiring Transfer</div>
            <div style={{ fontWeight: 700 }}>{affectedPassengerCount} passengers</div>
          </div>
        </div>
      </Card>

      {approvedReplacementId && (
        <Alert variant="success" title="Recovery Dispatch Approved (Demo Preview)">
          Replacement dispatch preview recorded for{' '}
          {DEMO_VEHICLES.find((v) => v.id === approvedReplacementId)?.busNumber}. No live SMS/FCM
          notifications were sent.
        </Alert>
      )}

      <Card title="Replacement Vehicle Screening Results" flush>
        <DataTable<{ vehicle: DemoVehicle; eligible: boolean; reason: string }>
          data={candidates}
          rowKey={(row) => row.vehicle.id}
          columns={[
            {
              key: 'bus',
              header: 'Candidate Vehicle',
              render: (r) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{r.vehicle.busNumber}</div>
                  <div className="tc-supporting-text">{r.vehicle.totalSeats} seats</div>
                </div>
              ),
            },
            {
              key: 'eligibility',
              header: 'Rule Screening',
              render: (r) => (
                <StatusBadge
                  label={r.eligible ? 'Eligible' : 'Ineligible'}
                  tone={r.eligible ? 'success' : 'danger'}
                />
              ),
            },
            { key: 'reason', header: 'Deterministic Rule Outcome', render: (r) => r.reason },
            {
              key: 'action',
              header: 'Admin Approval',
              render: (r) =>
                r.eligible ? (
                  <Button
                    size="sm"
                    variant="primary"
                    leftIcon={<CheckCircle2 size={14} />}
                    onClick={() => setApprovedReplacementId(r.vehicle.id)}
                  >
                    Approve Dispatch
                  </Button>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }} className="tc-supporting-text">
                    <ShieldAlert size={14} />
                    <span>Blocked</span>
                  </span>
                ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default IntelligentRecovery;
