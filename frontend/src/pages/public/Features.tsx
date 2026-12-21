import React, { useState } from 'react';
import { Check, RefreshCw } from 'lucide-react';
import campusBoardingSvg from '../../assets/campus-boarding.svg';
import campusRecoverySvg from '../../assets/campus-recovery.svg';
import { Container } from '../../components/common';
import { DualGPSBadge, ProgressBar, StatusBadge } from '../../components/data-display';
import { Button } from '../../components/ui';
import type { GPSTrackingState } from '../../types/domain';

export const Features: React.FC = () => {
  const [gpsMode, setGpsMode] = useState<GPSTrackingState>('dual_consistent');
  const [brakesPass, setBrakesPass] = useState(true);
  const [offlineQueued, setOfflineQueued] = useState(2);

  return (
    <div>
      {/* Header */}
      <section className="tc-pub-hero" style={{ padding: '48px 0' }}>
        <Container>
          <div style={{ maxWidth: '680px' }}>
            <div className="tc-pub-eyebrow">Platform Capabilities</div>
            <h1 className="tc-pub-hero-title" style={{ fontSize: 'clamp(1.875rem, 3vw, 2.5rem)' }}>
              Built for real campus transit constraints.
            </h1>
            <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)' }}>
              Explore interactive UI demonstrations of TransitCore’s core modules. Simulated
              previews below run locally; hardware GPS, camera QR scanning, and server sync are
              pending backend integration.
            </p>
          </div>
        </Container>
      </section>

      {/* Feature 1: Dual GPS Verification */}
      <section className="tc-pub-section">
        <Container>
          <div className="tc-pub-split">
            <div>
              <div className="tc-pub-eyebrow">01 • Dual GPS Verification</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Cross-checked Driver and Bus Incharge location streams
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                Comparing two independent onboard devices detects stale signals or coordinate drift
                before students rely on an ETA. Switch states to inspect how each condition is
                communicated.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(
                  [
                    { id: 'dual_consistent', label: 'Consistent' },
                    { id: 'single_source', label: 'Single Source' },
                    { id: 'location_mismatch', label: 'Mismatch' },
                    { id: 'offline', label: 'Offline' },
                  ] as { id: GPSTrackingState; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGpsMode(opt.id)}
                    className={`tc-pub-stage-btn ${gpsMode === opt.id ? 'tc-pub-stage-btn--active' : ''}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="tc-pub-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontWeight: 600 }}>Simulated GPS Comparison</span>
                <DualGPSBadge state={gpsMode} />
              </div>
              <div className="tc-supporting-text" style={{ marginBottom: '10px' }}>
                {gpsMode === 'offline'
                  ? 'Both streams offline — displaying last known stop (Science Park, 07:34 AM).'
                  : gpsMode === 'location_mismatch'
                    ? 'Driver & Incharge coordinates differ beyond threshold — flagged for admin audit.'
                    : gpsMode === 'single_source'
                      ? 'Only Driver stream is fresh; Incharge device offline.'
                      : 'Both Driver (±8m) and Incharge (±11m) streams agree.'}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Feature 2: QR Boarding & Separate Seating */}
      <section className="tc-pub-section tc-pub-section--white">
        <Container>
          <div className="tc-pub-split tc-pub-split--reverse">
            <div>
              <div className="tc-pub-eyebrow">02 • QR Boarding &amp; Separate Seating</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Institutional ID QR scanning with independent student and faculty quotas
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '18px' }}>
                Bus Incharges scan student IDs without requiring students to carry smartphones, with
                manual fallback when needed. Student and faculty capacities are tracked separately to
                prevent over-capacity boarding.
              </p>
              <div className="tc-pub-panel" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <ProgressBar label="Student Allocation (44 / 60)" value={44} max={60} tone="info" />
                  <ProgressBar label="Faculty Allocation incl. Incharge (6 / 10)" value={6} max={10} tone="success" />
                </div>
              </div>
            </div>

            <div className="tc-pub-media-frame">
              <img
                src={campusBoardingSvg}
                alt="QR boarding verification and seat capacity tracking"
                className="tc-pub-media-img"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Feature 3: Pre-Trip Inspection & Safety Gate */}
      <section className="tc-pub-section">
        <Container>
          <div className="tc-pub-split">
            <div>
              <div className="tc-pub-eyebrow">03 • Pre-Trip Vehicle Inspection</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Safety-gated dispatch before any trip can start
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                Drivers complete a stationary checklist covering engine, brakes, tyres, fuel,
                lights, and battery. Any unresolved critical issue blocks trip start automatically.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setBrakesPass((prev) => !prev)}
              >
                Toggle Brake Check ({brakesPass ? 'Simulate Critical Issue' : 'Mark Passed'})
              </Button>
            </div>

            <div className="tc-pub-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontWeight: 600 }}>Inspection Gate Preview (Simulated)</span>
                <StatusBadge
                  label={brakesPass ? 'Trip Start Allowed' : 'Dispatch Blocked'}
                  tone={brakesPass ? 'success' : 'danger'}
                />
              </div>
              <div className="tc-pub-list-row">
                <span style={{ fontSize: '14px' }}>Engine oil &amp; coolant</span>
                <StatusBadge label="Pass" tone="success" />
              </div>
              <div className="tc-pub-list-row">
                <span style={{ fontSize: '14px' }}>Primary &amp; emergency brakes</span>
                <StatusBadge label={brakesPass ? 'Pass' : 'Critical'} tone={brakesPass ? 'success' : 'danger'} />
              </div>
              <div className="tc-pub-list-row">
                <span style={{ fontSize: '14px' }}>Tyres, lights &amp; battery</span>
                <StatusBadge label="Pass" tone="success" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Feature 4: Offline Attendance Queue */}
      <section className="tc-pub-section tc-pub-section--white">
        <Container>
          <div className="tc-pub-split tc-pub-split--reverse">
            <div>
              <div className="tc-pub-eyebrow">04 • Offline Attendance Synchronization</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Local queuing during campus connectivity dead zones
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                When mobile coverage drops, boarding entries are queued locally (IndexedDB in full
                integration) and reconciled safely without duplicate records once connectivity
                returns.
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <Button variant="secondary" size="sm" onClick={() => setOfflineQueued((c) => c + 1)}>
                  Queue Demo Record
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<RefreshCw size={14} />}
                  onClick={() => setOfflineQueued(0)}
                >
                  Simulate Sync ({offlineQueued} pending)
                </Button>
              </div>
            </div>

            <div className="tc-pub-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontWeight: 600 }}>Local Queue Preview (Simulated)</span>
                <StatusBadge
                  label={offlineQueued > 0 ? `${offlineQueued} Pending Sync` : 'All Synced'}
                  tone={offlineQueued > 0 ? 'warning' : 'success'}
                />
              </div>
              <p className="tc-supporting-text">
                {offlineQueued > 0
                  ? `${offlineQueued} boarding record(s) held in local demonstration queue awaiting sync.`
                  : 'All demonstration boarding records are synchronized.'}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Feature 5: Disruption & Breakdown Recovery */}
      <section className="tc-pub-section">
        <Container>
          <div className="tc-pub-split">
            <div>
              <div className="tc-pub-eyebrow">05 • Disruption Reporting &amp; Breakdown Recovery</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Deterministic standby screening and passenger transfer tracking
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                Incharges and drivers log traffic delays or breakdowns directly to the Transport
                Admin queue. The recovery view screens available vehicles by readiness, seat
                capacity, and route fit—requiring admin approval before dispatch.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--color-status-success)' }}>
                <Check size={16} />
                <span>Rule-based safety constraints cannot be bypassed.</span>
              </div>
            </div>

            <div className="tc-pub-media-frame">
              <img
                src={campusRecoverySvg}
                alt="Breakdown recovery vehicle screening diagram"
                className="tc-pub-media-img"
              />
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Features;
