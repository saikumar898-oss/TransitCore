import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { Card, DataTable, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import {
  analyticsService,
  type RecoveryCandidateDTO,
  type RecoveryRecommendationDTO,
} from '../../services/analyticsService';
import { isMockApiEnabled } from '../../services/apiClient';

export const IntelligentRecovery: React.FC = () => {
  const isMock = isMockApiEnabled();
  const { trips } = useDemoState();
  const [affectedVehicleId, setAffectedVehicleId] = useState('veh-07');
  const [recommendation, setRecommendation] = useState<RecoveryRecommendationDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [approvalResult, setApprovalResult] = useState<{
    recoveryId: string;
    busNumber: string;
    approvedAt: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const affectedVehicle = DEMO_VEHICLES.find((v) => v.id === affectedVehicleId) ?? DEMO_VEHICLES[0];
  const affectedTrip = trips.find((t) => t.vehicleId === affectedVehicle.id && t.shift === 'Morning');
  const affectedPassengerCount = affectedTrip
    ? affectedTrip.occupiedStudentSeats + affectedTrip.occupiedFacultySeats
    : 45;

  const loadRecommendation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.recommendRecovery(affectedVehicleId, affectedPassengerCount);
      setRecommendation(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to screen replacement vehicles.');
    } finally {
      setLoading(false);
    }
  }, [affectedVehicleId, affectedPassengerCount]);

  useEffect(() => {
    loadRecommendation();
  }, [loadRecommendation]);

  const handleApprove = async (candidate: RecoveryCandidateDTO) => {
    setApprovingId(candidate.vehicleId);
    setError(null);
    try {
      const res = await analyticsService.approveRecovery(
        affectedVehicleId,
        candidate.vehicleId,
        `Approved standby replacement for ${affectedVehicle.busNumber}`
      );
      setApprovalResult({
        recoveryId: res.recoveryId,
        busNumber: candidate.busNumber,
        approvedAt: res.approvedAt,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to approve recovery dispatch.');
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert
        variant="info"
        title={
          isMock
            ? 'AI-Assisted Breakdown Recovery Screening (Demo)'
            : 'AI-Assisted Breakdown Recovery Screening'
        }
      >
        Replacement vehicle eligibility is evaluated deterministically using pre-trip safety
        readiness, standby availability, and passenger capacity rules. Administrator approval is
        always required before dispatch.
      </Alert>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card
        title="Affected Trip & Passenger Count"
        action={
          <div style={{ minWidth: '220px' }}>
            <Select
              aria-label="Select affected vehicle"
              value={affectedVehicleId}
              onChange={(e) => {
                setAffectedVehicleId(e.target.value);
                setApprovalResult(null);
              }}
              options={DEMO_VEHICLES.map((v) => ({
                value: v.id,
                label: `${v.busNumber} (${v.registrationNumber})`,
              }))}
            />
          </div>
        }
      >
        <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
          <div>
            <div className="tc-supporting-text">Selected Vehicle</div>
            <div style={{ fontWeight: 700 }}>{affectedVehicle.busNumber}</div>
          </div>
          <div>
            <div className="tc-supporting-text">Passengers Requiring Transfer</div>
            <div style={{ fontWeight: 700 }}>{affectedPassengerCount} passengers</div>
          </div>
        </div>

        {recommendation && (
          <div
            className="tc-inline-card tc-inline-card--info"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              fontSize: '13.5px',
            }}
          >
            <Sparkles size={16} color="var(--color-primary-navy)" style={{ marginTop: '2px', flexShrink: 0 }} />
            <span>{recommendation.aiSummary}</span>
          </div>
        )}
      </Card>

      {approvalResult && (
        <Alert variant="success" title="Recovery Dispatch Approved">
          Replacement dispatch recorded for <strong>{approvalResult.busNumber}</strong> (Ref:{' '}
          <code>{approvalResult.recoveryId}</code>) at{' '}
          {new Date(approvalResult.approvedAt).toLocaleTimeString()}.
        </Alert>
      )}

      <Card title="Replacement Vehicle Screening Results" flush>
        <DataTable<RecoveryCandidateDTO>
          data={recommendation?.candidates ?? []}
          rowKey={(row) => row.vehicleId}
          isLoading={loading}
          emptyTitle="No standby candidates found"
          columns={[
            {
              key: 'bus',
              header: 'Candidate Vehicle',
              render: (r) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{r.busNumber}</div>
                  <div className="tc-supporting-text">{r.totalSeats} seats</div>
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
                    isLoading={approvingId === r.vehicleId}
                    leftIcon={<CheckCircle2 size={14} />}
                    onClick={() => handleApprove(r)}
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
