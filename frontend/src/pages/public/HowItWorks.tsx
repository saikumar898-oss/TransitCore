import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Container } from '../../components/common';
import { DualGPSBadge, ProgressBar, StatusBadge } from '../../components/data-display';
import { Button } from '../../components/ui';

interface LifecycleStage {
  id: string;
  label: string;
  stakeholder: string;
  action: string;
  workflow: string;
  previewTitle: string;
  previewDetail: string;
  previewBadge: string;
  previewTone: 'info' | 'success' | 'warning' | 'danger';
}

const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    id: 'assignment',
    label: 'Daily Assignment',
    stakeholder: 'Transport Admin',
    action: 'Links vehicle, driver, bus incharge, and route for morning/evening shifts.',
    workflow:
      'Admin verifies vehicle availability and publishes the daily assignment so Driver, Incharge, and assigned Students see the active schedule.',
    previewTitle: 'Assignment: Bus 07 → Route R-04',
    previewDetail: 'Driver DRV-107 & Incharge EMP-207 assigned for 07:10 AM Morning Shift.',
    previewBadge: 'Scheduled',
    previewTone: 'info',
  },
  {
    id: 'inspection',
    label: 'Vehicle Inspection',
    stakeholder: 'Driver',
    action: 'Completes mandatory pre-trip checklist while vehicle is stationary.',
    workflow:
      'Driver verifies engine, brakes, tyres, fuel, lights, and battery. Any critical issue blocks trip start until resolved.',
    previewTitle: 'Pre-Trip Safety Gate',
    previewDetail: '6/6 mandatory checklist items passed; trip start unlocked.',
    previewBadge: 'Readiness Confirmed',
    previewTone: 'success',
  },
  {
    id: 'gps',
    label: 'GPS Sharing',
    stakeholder: 'Driver & Bus Incharge',
    action: 'Both onboard devices transmit foreground location updates during the trip.',
    workflow:
      'The backend compares geographic distance, freshness, and accuracy to classify Dual Verified, Single-Source, Mismatch, or Offline states.',
    previewTitle: 'Dual GPS Verification',
    previewDetail: 'Driver (±8m) and Incharge (±11m) streams agree near Science Park.',
    previewBadge: 'Dual Verified',
    previewTone: 'success',
  },
  {
    id: 'boarding',
    label: 'Passenger Boarding',
    stakeholder: 'Bus Incharge & Students',
    action: 'Incharge scans student ID QR codes or uses audited manual verification.',
    workflow:
      'Duplicate scans are blocked, student (60) and faculty (10) capacities are enforced separately, and offline entries queue safely.',
    previewTitle: 'Boarding & Capacity Guard',
    previewDetail: 'Student seats: 44/60 • Faculty seats: 6/10 • Zero duplicates.',
    previewBadge: 'Capacity Checked',
    previewTone: 'info',
  },
  {
    id: 'monitoring',
    label: 'Journey Monitoring',
    stakeholder: 'Students & Transport Admin',
    action: 'Tracks stop-by-stop progress, arrival estimates, and route adherence.',
    workflow:
      'Students view next pickup ETA while Transport Admin monitors fleet-wide occupancy and delay indicators.',
    previewTitle: 'Corridor R-04 Progress',
    previewDetail: 'Passed Metro Junction • Next stop Science Park (+3 min delay).',
    previewBadge: 'In Progress',
    previewTone: 'info',
  },
  {
    id: 'incident',
    label: 'Incident Handling',
    stakeholder: 'Incharge, Driver & Admin',
    action: 'Logs traffic delays or breakdowns and screens eligible standby vehicles.',
    workflow:
      'Deterministic rules verify replacement vehicle readiness and capacity before Transport Admin approves dispatch and passenger transfer.',
    previewTitle: 'Breakdown Recovery Screening',
    previewDetail: 'Bus 14 (70 seats, Ready) screened as eligible standby replacement.',
    previewBadge: 'Admin Approval',
    previewTone: 'warning',
  },
  {
    id: 'arrival',
    label: 'Campus Arrival',
    stakeholder: 'Driver & Bus Incharge',
    action: 'Closes the active trip safely after arriving at the campus terminal.',
    workflow:
      'Stationary trip completion archives GPS streams, finalizes passenger counts, and releases the vehicle for the next scheduled shift.',
    previewTitle: 'Trip Completion',
    previewDetail: 'Morning trip closed at Engineering Campus; vehicle ready for Evening shift.',
    previewBadge: 'Completed',
    previewTone: 'success',
  },
  {
    id: 'reports',
    label: 'Reports',
    stakeholder: 'Transport Admin',
    action: 'Reviews operational metrics and exports CSV attendance and incident logs.',
    workflow:
      'Daily attendance, seat utilization, delay analysis, and maintenance history are compiled from verified trip records.',
    previewTitle: 'Operational Exports',
    previewDetail: 'Attendance CSV & Incident History CSV ready for institutional audit.',
    previewBadge: 'Audit Ready',
    previewTone: 'info',
  },
];

export const HowItWorks: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStage = LIFECYCLE_STAGES[activeIndex];

  return (
    <div>
      <section className="tc-pub-hero" style={{ padding: '48px 0' }}>
        <Container>
          <div style={{ maxWidth: '700px' }}>
            <div className="tc-pub-eyebrow">Connected Transportation Lifecycle</div>
            <h1 className="tc-pub-hero-title" style={{ fontSize: 'clamp(1.875rem, 3vw, 2.5rem)' }}>
              From morning assignment to verified arrival.
            </h1>
            <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)' }}>
              Select any stage in the eight-step operational timeline below to inspect the
              responsible stakeholder, action, workflow, and corresponding system preview.
            </p>
          </div>
        </Container>
      </section>

      <section className="tc-pub-section">
        <Container>
          {/* Interactive Connected Timeline Rail */}
          <div className="tc-pub-timeline-rail" role="tablist" aria-label="Transportation lifecycle stages">
            {LIFECYCLE_STAGES.map((stage, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className={`tc-pub-stage-btn ${isSelected ? 'tc-pub-stage-btn--active' : ''}`}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>

          <div className="tc-pub-split">
            <div>
              <div className="tc-pub-eyebrow">Responsible Stakeholder: {activeStage.stakeholder}</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '10px' }}>
                {activeStage.label}
              </h2>
              <p className="tc-body-text" style={{ fontWeight: 500, marginBottom: '12px' }}>
                {activeStage.action}
              </p>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                {activeStage.workflow}
              </p>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                >
                  Previous Stage
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={activeIndex === LIFECYCLE_STAGES.length - 1}
                  onClick={() => setActiveIndex((i) => Math.min(LIFECYCLE_STAGES.length - 1, i + 1))}
                  rightIcon={<ArrowRight size={14} />}
                >
                  Next Stage
                </Button>
              </div>
            </div>

            <div className="tc-pub-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 600, fontSize: '15px' }}>{activeStage.previewTitle}</span>
                <StatusBadge label={activeStage.previewBadge} tone={activeStage.previewTone} />
              </div>

              <p className="tc-supporting-text" style={{ marginBottom: '16px' }}>
                {activeStage.previewDetail}
              </p>

              {activeStage.id === 'gps' && (
                <div style={{ marginBottom: '12px' }}>
                  <DualGPSBadge state="dual_consistent" />
                </div>
              )}

              {activeStage.id === 'boarding' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
                  <ProgressBar label="Student Seats (44 / 60)" value={44} max={60} tone="info" />
                  <ProgressBar label="Faculty Seats (6 / 10)" value={6} max={10} tone="success" />
                </div>
              )}

              <div
                style={{
                  paddingTop: '12px',
                  borderTop: '1px solid var(--color-border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span className="tc-supporting-text" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={14} color="var(--color-status-success)" />
                  <span>Demonstration Preview</span>
                </span>
                <Link to="/login" style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--color-primary-navy)' }}>
                  Test in Portal →
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default HowItWorks;
