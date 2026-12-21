import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Navigation, ShieldCheck } from 'lucide-react';
import campusBoardingSvg from '../../assets/campus-boarding.svg';
import campusBusHeroSvg from '../../assets/campus-bus-hero.svg';
import campusRecoverySvg from '../../assets/campus-recovery.svg';
import { Container } from '../../components/common';
import { DualGPSBadge, ProgressBar } from '../../components/data-display';
import { Button } from '../../components/ui';
import type { GPSTrackingState } from '../../types/domain';

const GPS_PREVIEW_STATES: Record<
  GPSTrackingState,
  { label: string; driver: string; incharge: string; note: string }
> = {
  dual_consistent: {
    label: 'Both Sources Consistent',
    driver: 'Online • ±8m • 07:34:12 AM',
    incharge: 'Online • ±11m • 07:34:10 AM',
    note: 'Driver and Bus Incharge coordinates agree within threshold.',
  },
  single_source: {
    label: 'Single Source Available',
    driver: 'Online • ±12m • 07:29:45 AM',
    incharge: 'Offline • Stale (07:21:00 AM)',
    note: 'One active stream available; marked as single-source tracking.',
  },
  location_mismatch: {
    label: 'Location Mismatch',
    driver: 'Online • ±14m • 07:33:50 AM',
    incharge: 'Online • ±62m • 07:33:42 AM',
    note: 'Sources diverge beyond threshold; flagged for admin review.',
  },
  offline: {
    label: 'Both Sources Offline',
    driver: 'Offline • Last seen 06:15 PM',
    incharge: 'Offline • Last seen 06:12 PM',
    note: 'Displays last known stop and timestamp; never claims live tracking.',
  },
};

const STAKEHOLDER_ROWS = [
  {
    role: 'Student',
    focus: 'Journey Visibility & QR Pass',
    summary:
      'Checks assigned bus, pickup stop ETA, remaining student seats, attendance history, and institutional QR identity.',
  },
  {
    role: 'Driver',
    focus: 'Safety Readiness & Stationary Controls',
    summary:
      'Completes mandatory pre-trip inspection checklists before starting trips, shares GPS status, and reports mechanical issues.',
  },
  {
    role: 'Bus Incharge',
    focus: 'QR Boarding & Capacity Enforcement',
    summary:
      'Validates student and faculty boarding, prevents duplicates, enforces separate seat quotas, and queues records offline.',
  },
  {
    role: 'Transport Admin',
    focus: 'Fleet Command & Recovery Approval',
    summary:
      'Monitors Dual GPS health, reviews delays and maintenance blocks, screens standby buses, and exports operational CSVs.',
  },
];

export const Home: React.FC = () => {
  const [gpsState, setGpsState] = useState<GPSTrackingState>('dual_consistent');
  const activeGps = GPS_PREVIEW_STATES[gpsState];

  return (
    <div>
      {/* Split-Screen Hero */}
      <section className="tc-pub-hero">
        <Container>
          <div className="tc-pub-hero-grid">
            <div>
              <div className="tc-pub-eyebrow">Verify. Predict. Recover.</div>
              <h1 className="tc-pub-hero-title">Smarter Campus Mobility.</h1>
              <p className="tc-pub-hero-sub">
                Connected journeys, verified boarding, and coordinated fleet operations.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <Link to="/login">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight size={16} />}>
                    Open Login Portal
                  </Button>
                </Link>
                <Link to="/how-it-works">
                  <Button variant="secondary" size="lg">
                    Explore How It Works
                  </Button>
                </Link>
              </div>
            </div>

            <div className="tc-pub-hero-visual">
              <img
                src={campusBusHeroSvg}
                alt="TransitCore campus shuttle arriving at an architectural university transit shelter"
                className="tc-pub-hero-img"
              />
              <div className="tc-pub-route-strip">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600, color: 'var(--color-primary-navy)' }}>
                  <MapPin size={16} />
                  <span>Corridor R-04: Central Terminal → Science Park → Engineering Campus</span>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                  Route Visualization (Demo)
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Dual-Source GPS Verification */}
      <section className="tc-pub-section">
        <Container>
          <div className="tc-pub-split">
            <div>
              <div className="tc-pub-eyebrow">Location Integrity</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Dual-source GPS verification instead of blind coordinates
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                TransitCore compares independent location streams from the Driver and Bus Incharge
                using timestamp freshness, accuracy, and distance. When both devices lose
                connectivity, the system surfaces the last known location rather than claiming live
                tracking.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(Object.keys(GPS_PREVIEW_STATES) as GPSTrackingState[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setGpsState(key)}
                    className={`tc-pub-stage-btn ${
                      gpsState === key ? 'tc-pub-stage-btn--active' : ''
                    }`}
                  >
                    {GPS_PREVIEW_STATES[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="tc-pub-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                  <Navigation size={16} color="var(--color-primary-navy)" />
                  <span>Bus 07 Verification Preview (Simulated)</span>
                </div>
                <DualGPSBadge state={gpsState} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div style={{ padding: '12px', backgroundColor: 'var(--color-dashboard-bg)', borderRadius: '6px' }}>
                  <div className="tc-supporting-text">Driver Stream</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 600, marginTop: '4px' }}>
                    {activeGps.driver}
                  </div>
                </div>
                <div style={{ padding: '12px', backgroundColor: 'var(--color-dashboard-bg)', borderRadius: '6px' }}>
                  <div className="tc-supporting-text">Incharge Stream</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 600, marginTop: '4px' }}>
                    {activeGps.incharge}
                  </div>
                </div>
              </div>
              <p className="tc-supporting-text">{activeGps.note}</p>
            </div>
          </div>
        </Container>
      </section>

      {/* Boarding & Separate Capacity Demonstration */}
      <section className="tc-pub-section tc-pub-section--white">
        <Container>
          <div className="tc-pub-split tc-pub-split--reverse">
            <div>
              <div className="tc-pub-eyebrow">Boarding &amp; Capacity</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Verified boarding with separate student and faculty seating
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                Bus Incharges scan institutional ID QR codes—or apply an audited manual fallback—so
                students never need a smartphone to board. Student and faculty seat allocations are
                enforced independently to prevent over-capacity trips.
              </p>
              <div className="tc-pub-panel" style={{ padding: '18px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <ProgressBar
                    label="Example Vehicle: Student Seats (44 / 60 occupied)"
                    value={44}
                    max={60}
                    tone="info"
                  />
                  <ProgressBar
                    label="Example Vehicle: Faculty Seats incl. Incharge (6 / 10 occupied)"
                    value={6}
                    max={10}
                    tone="success"
                  />
                </div>
              </div>
            </div>

            <div className="tc-pub-media-frame">
              <img
                src={campusBoardingSvg}
                alt="QR boarding verification and campus shuttle entry workflow"
                className="tc-pub-media-img"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Stakeholder Coordination Directory */}
      <section className="tc-pub-section">
        <Container>
          <div style={{ maxWidth: '640px', marginBottom: '28px' }}>
            <div className="tc-pub-eyebrow">Coordinated Operations</div>
            <h2 className="tc-section-heading">
              Four stakeholders operating on one shared record
            </h2>
          </div>

          <div className="tc-pub-panel">
            {STAKEHOLDER_ROWS.map((row) => (
              <div key={row.role} className="tc-pub-list-row" style={{ flexWrap: 'wrap' }}>
                <div style={{ minWidth: '220px' }}>
                  <div style={{ fontWeight: 700, color: 'var(--color-primary-navy)', fontSize: '15px' }}>
                    {row.role}
                  </div>
                  <div className="tc-supporting-text">{row.focus}</div>
                </div>
                <p className="tc-supporting-text" style={{ flex: 1, minWidth: '260px', color: 'var(--color-text-primary)' }}>
                  {row.summary}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Disruption & Recovery Workflow */}
      <section className="tc-pub-section tc-pub-section--white">
        <Container>
          <div className="tc-pub-split">
            <div className="tc-pub-media-frame">
              <img
                src={campusRecoverySvg}
                alt="Deterministic replacement vehicle screening and passenger transfer workflow"
                className="tc-pub-media-img"
              />
            </div>

            <div>
              <div className="tc-pub-eyebrow">Disruption &amp; Recovery</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Rule-based replacement screening when a vehicle breaks down
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '18px' }}>
                When a breakdown or critical safety issue occurs, TransitCore identifies affected
                passengers and screens standby buses against readiness, capacity, and route
                compatibility rules before presenting options for Transport Admin approval.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <CheckCircle2 size={16} color="var(--color-status-success)" />
                  <span>Vehicles with unresolved safety issues are automatically blocked.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <ShieldCheck size={16} color="var(--color-primary-navy)" />
                  <span>Administrative approval is required before any replacement dispatch.</span>
                </div>
              </div>
              <Link to="/features">
                <Button variant="outline" rightIcon={<ArrowRight size={15} />}>
                  Inspect All Platform Capabilities
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Final Portal CTA */}
      <section className="tc-pub-section tc-pub-section--indigo">
        <Container>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '24px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ maxWidth: '600px' }}>
              <div className="tc-pub-eyebrow tc-pub-eyebrow--amber">Portal Access</div>
              <h2 className="tc-section-heading" style={{ color: 'var(--color-white)', marginBottom: '8px' }}>
                Ready to explore the TransitCore portals?
              </h2>
              <p style={{ fontSize: '15px', color: '#CBD5E1' }}>
                Open the Login Portal to preview the Student, Driver, Bus Incharge, and Transport
                Admin workspaces using the shared Bus 07 demonstration dataset.
              </p>
            </div>
            <Link to="/login">
              <Button
                size="lg"
                style={{ backgroundColor: 'var(--color-golden-amber)', color: 'var(--color-white)' }}
                rightIcon={<ArrowRight size={16} />}
              >
                Open Login Portal
              </Button>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Home;
