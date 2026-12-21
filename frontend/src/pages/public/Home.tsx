import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from 'lucide-react';
import { Container } from '../../components/common';
import { DualGPSBadge, ProgressBar, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';
import { DEMO_ROUTES, DEMO_VEHICLES, INITIAL_DEMO_TRIPS } from '../../data/demoData';
import type { GPSTrackingState } from '../../types/domain';

const GPS_PREVIEW: Record<
  GPSTrackingState,
  { label: string; driver: string; incharge: string; summary: string }
> = {
  dual_consistent: {
    label: 'Verified',
    driver: 'Online • ±8m • 07:34:12 AM',
    incharge: 'Online • ±11m • 07:34:10 AM',
    summary: 'Driver and Bus Incharge streams agree within distance and freshness thresholds.',
  },
  single_source: {
    label: 'Single-Source',
    driver: 'Online • ±12m • 07:29:45 AM',
    incharge: 'Offline • Last seen 07:21:00 AM',
    summary: 'Only one fresh device stream is available; marked as single-source tracking.',
  },
  location_mismatch: {
    label: 'Mismatch',
    driver: 'Online • ±14m • 07:33:50 AM',
    incharge: 'Online • ±62m • 07:33:42 AM',
    summary: 'Fresh sources diverge beyond threshold; flagged for Transport Admin review.',
  },
  offline: {
    label: 'Offline',
    driver: 'Offline • Last seen 06:15 PM',
    incharge: 'Offline • Last seen 06:12 PM',
    summary: 'Both sources offline. Displays last known stop and timestamp instead of live tracking.',
  },
};

const WORKFLOW_STAGES = [
  {
    id: 'assignment',
    label: 'Daily Bus Assignment',
    role: 'Transport Admin',
    action: 'Assigns vehicle, driver, bus incharge, and route for morning and evening shifts.',
    detail: 'Establishes the daily operational record linking Bus 07 to Route R-04 and onboard staff.',
  },
  {
    id: 'inspection',
    label: 'Vehicle Inspection',
    role: 'Driver',
    action: 'Completes mandatory pre-trip checklist while the vehicle is stationary.',
    detail: 'Verifies engine, brakes, tyres, fuel, lights, and battery. Critical issues block trip start.',
  },
  {
    id: 'trip-start',
    label: 'Trip Start',
    role: 'Driver',
    action: 'Starts the scheduled trip after vehicle readiness is confirmed.',
    detail: 'Transitions trip state from scheduled to active and notifies assigned passengers.',
  },
  {
    id: 'dual-gps',
    label: 'Dual GPS Tracking',
    role: 'Driver & Bus Incharge',
    action: 'Both onboard devices share foreground location updates during the trip.',
    detail: 'Backend rules compare distance, freshness, and accuracy across both independent streams.',
  },
  {
    id: 'boarding',
    label: 'Passenger Boarding',
    role: 'Bus Incharge & Passengers',
    action: 'Incharge scans institutional ID QR codes or applies audited manual fallback.',
    detail: 'Prevents duplicate scans, enforces separate student/faculty seat quotas, and queues offline.',
  },
  {
    id: 'monitoring',
    label: 'Route Monitoring',
    role: 'Students & Transport Admin',
    action: 'Monitors stop-by-stop progress, arrival estimates, and fleet occupancy.',
    detail: 'Updates pickup ETAs along corridor stops and surfaces verified location states.',
  },
  {
    id: 'disruption',
    label: 'Disruption Handling',
    role: 'Driver, Incharge & Admin',
    action: 'Reports traffic delays, roadwork, or breakdowns and screens standby vehicles.',
    detail: 'Deterministic rules check replacement readiness and capacity before admin approval.',
  },
  {
    id: 'arrival',
    label: 'Campus Arrival',
    role: 'Driver & Bus Incharge',
    action: 'Closes the active trip safely upon arrival at the campus terminal.',
    detail: 'Finalizes trip timestamps and releases the vehicle for its next scheduled shift.',
  },
  {
    id: 'reports',
    label: 'Attendance and Reports',
    role: 'Transport Admin',
    action: 'Reviews attendance logs, utilization, maintenance history, and CSV exports.',
    detail: 'Compiles audit-ready operational reports from recorded trip and boarding data.',
  },
];

const SUPPORT_FAQS = [
  {
    q: 'How do students and staff obtain login credentials?',
    a: 'TransitCore is a closed institutional platform. Transport Admins provision accounts from verified institutional records and issue initial credentials securely.',
  },
  {
    q: 'Do students need a smartphone for boarding attendance?',
    a: 'No. Every student has a unique passenger QR identifier tied to their institutional ID card, scanned by the Bus Incharge with manual fallback support.',
  },
  {
    q: 'How does TransitCore handle poor network coverage?',
    a: 'Boarding and incident records queue locally with pending status until connectivity returns. Offline GPS devices display their last known stop and timestamp.',
  },
];

export const Home: React.FC = () => {
  const location = useLocation();

  // Interactive Feature States
  const [gpsMode, setGpsMode] = useState<GPSTrackingState>('dual_consistent');
  const [qrScanned, setQrScanned] = useState(false);
  const [brakesReady, setBrakesReady] = useState(true);
  const [offlinePending, setOfflinePending] = useState(2);
  const [recoveryApproved, setRecoveryApproved] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  // Contact Draft Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCategory, setContactCategory] = useState('route');
  const [contactMessage, setContactMessage] = useState('');
  const [contactErrors, setContactErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Demo reference data
  const bus07 = DEMO_VEHICLES[0];
  const route04 = DEMO_ROUTES[0];
  const trip07 = INITIAL_DEMO_TRIPS[0];
  const availableStudentSeats = bus07.studentSeats - trip07.occupiedStudentSeats;

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const target = document.getElementById(id);
    if (!target) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: Math.max(0, top), behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [location.hash]);

  const scrollToFeatures = () => {
    const target = document.getElementById('features');
    if (!target) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - 80),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { name?: string; email?: string; message?: string } = {};
    if (!contactName.trim()) errs.name = 'Name is required.';
    if (!contactEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      errs.email = 'Enter a valid institutional email address.';
    }
    if (!contactMessage.trim() || contactMessage.trim().length < 10) {
      errs.message = 'Please enter at least 10 characters.';
    }
    setContactErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const activeStage = WORKFLOW_STAGES[activeStageIdx];
  const activeGps = GPS_PREVIEW[gpsMode];

  return (
    <div>
      {/* 1. HOME HERO SECTION */}
      <section id="home" className="tc-pub-hero">
        <Container>
          <div className="tc-pub-hero-grid">
            <div>
              <div className="tc-pub-eyebrow">Verify. Predict. Recover.</div>
              <h1 className="tc-pub-hero-title">Smarter Campus Mobility.</h1>
              <p className="tc-pub-hero-sub">
                Manage campus journeys, verified boarding, and fleet operations from one connected
                platform.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <Link to="/login">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight size={16} />}>
                    Login Portal
                  </Button>
                </Link>
                <Button variant="secondary" size="lg" onClick={scrollToFeatures}>
                  Explore Features
                </Button>
              </div>
            </div>

            {/* Product Interface Preview (Synthetic Demo Data) */}
            <div className="tc-pub-panel" aria-label="TransitCore journey preview">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '12px',
                  paddingBottom: '14px',
                  borderBottom: '1px solid var(--color-border-subtle)',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    {bus07.busNumber} • {route04.code} {route04.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '4px' }}>
                    <span className="tc-tabular" style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-primary-navy)' }}>
                      07:38 AM
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: 600 }}>
                      Est. pickup at Science Park
                    </span>
                  </div>
                </div>
                <DualGPSBadge state="dual_consistent" />
              </div>

              {/* Connected Route Timeline */}
              <div style={{ padding: '14px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                {route04.stops.map((stop) => (
                  <div
                    key={stop.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '76px 18px 1fr auto',
                      gap: '10px',
                      alignItems: 'center',
                      padding: '6px 0',
                      fontSize: '13px',
                    }}
                  >
                    <span className="tc-tabular" style={{ color: 'var(--color-text-secondary)' }}>
                      {stop.estimatedTime}
                    </span>
                    <span
                      className={`tc-stop-dot ${
                        stop.status === 'completed'
                          ? 'tc-stop-dot--passed'
                          : stop.status === 'next'
                            ? 'tc-stop-dot--next'
                            : ''
                      }`}
                    />
                    <span style={{ fontWeight: stop.status === 'next' ? 600 : 400 }}>
                      {stop.name}
                    </span>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color:
                          stop.status === 'completed'
                            ? 'var(--color-status-success)'
                            : stop.status === 'next'
                              ? 'var(--color-primary-navy)'
                              : 'var(--color-text-muted)',
                      }}
                    >
                      {stop.status === 'completed' ? 'Passed' : stop.status === 'next' ? 'Next' : 'Upcoming'}
                    </span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  paddingTop: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                  fontSize: '13px',
                }}
              >
                <span>
                  Journey Status: <strong style={{ color: 'var(--color-status-success)' }}>In Progress (+3 min)</strong>
                </span>
                <span className="tc-tabular">
                  Student Seats Open: <strong>{availableStudentSeats} / {bus07.studentSeats}</strong>
                </span>
                <span className="tc-supporting-text" style={{ fontSize: '11.5px' }}>
                  Demonstration Preview Data
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. ABOUT SECTION */}
      <section id="about" className="tc-pub-section">
        <Container>
          <div className="tc-pub-split" style={{ alignItems: 'start' }}>
            <div>
              <div className="tc-pub-eyebrow">About TransitCore</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                Coordinated campus transit built for institutional accountability
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                Daily college bus operations face recurring coordination gaps: manual boarding
                registers, fragmented location updates, unverified vehicle readiness, road
                disruptions, and connectivity dead zones along campus corridors.
              </p>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)' }}>
                TransitCore connects passengers, drivers, bus incharges, and transport
                administrators on one shared operational workflow—replacing informal phone calls
                with verifiable records.
              </p>
            </div>

            <div className="tc-pub-panel">
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-primary-navy)', marginBottom: '12px' }}>
                Connected Stakeholder Model
              </div>
              {[
                {
                  role: 'Students & Faculty',
                  detail: 'View assigned bus, pickup ETA, Dual GPS status, seat availability, and boarding history.',
                },
                {
                  role: 'Drivers',
                  detail: 'Complete stationary pre-trip safety checklists, manage trips, and report vehicle issues.',
                },
                {
                  role: 'Bus Incharges',
                  detail: 'Verify QR boarding, enforce separate student/faculty seat quotas, and queue offline records.',
                },
                {
                  role: 'Transport Administrators',
                  detail: 'Monitor fleet readiness, audit Dual GPS discrepancies, approve recovery buses, and export reports.',
                },
              ].map((item) => (
                <div key={item.role} className="tc-pub-list-row">
                  <div style={{ minWidth: '170px', fontWeight: 600, fontSize: '13.5px' }}>{item.role}</div>
                  <div className="tc-supporting-text" style={{ flex: 1 }}>{item.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 3. FEATURES SECTION */}
      <section id="features" className="tc-pub-section tc-pub-section--white">
        <Container>
          <div style={{ maxWidth: '680px', marginBottom: '40px' }}>
            <div className="tc-pub-eyebrow">Platform Capabilities</div>
            <h2 className="tc-section-heading" style={{ marginBottom: '8px' }}>
              Operational modules designed for real fleet constraints
            </h2>
            <p className="tc-supporting-text">
              Interactive previews below demonstrate frontend behavior with synthetic data. Backend
              Firebase services, hardware GPS, camera QR scanning, and IndexedDB sync are pending
              integration.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
            {/* Feature 1: Dual-source GPS verification */}
            <div className="tc-pub-split">
              <div>
                <h3 className="tc-card-heading" style={{ fontSize: '18px', marginBottom: '8px' }}>
                  1. Dual-source GPS verification
                </h3>
                <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                  Compares independent Driver and Bus Incharge streams across four states: Verified,
                  Single-Source, Mismatch, and Offline. When both devices are offline, the last
                  known stop and timestamp are shown instead of claiming live tracking.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {(Object.keys(GPS_PREVIEW) as GPSTrackingState[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setGpsMode(mode)}
                      className={`tc-pub-stage-btn ${gpsMode === mode ? 'tc-pub-stage-btn--active' : ''}`}
                    >
                      {GPS_PREVIEW[mode].label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="tc-pub-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontWeight: 600, fontSize: '14px' }}>GPS Comparison (Simulated)</span>
                  <DualGPSBadge state={gpsMode} />
                </div>
                <div className="tc-pub-list-row">
                  <span className="tc-supporting-text">Driver</span>
                  <span style={{ fontSize: '13px', fontWeight: 500 }}>{activeGps.driver}</span>
                </div>
                <div className="tc-pub-list-row">
                  <span className="tc-supporting-text">Incharge</span>
                  <span style={{ fontSize: '13px', fontWeight: 500 }}>{activeGps.incharge}</span>
                </div>
                <p className="tc-supporting-text" style={{ marginTop: '10px' }}>{activeGps.summary}</p>
              </div>
            </div>

            {/* Feature 2 & 3: QR Boarding + Separate Seat Capacity */}
            <div className="tc-pub-split tc-pub-split--reverse">
              <div>
                <h3 className="tc-card-heading" style={{ fontSize: '18px', marginBottom: '8px' }}>
                  2. QR boarding &amp; 3. Separate seat capacity management
                </h3>
                <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                  Students present institutional ID QR codes (with audited manual fallback) while
                  duplicate boarding is blocked. Bus 07 enforces 60 student seats and 10 faculty
                  seats (including the bus incharge) independently.
                </p>
                <Button size="sm" variant="secondary" onClick={() => setQrScanned((v) => !v)}>
                  {qrScanned ? 'Reset Demo Boarding' : 'Simulate QR Boarding (Aarav Sharma)'}
                </Button>
              </div>
              <div className="tc-pub-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontWeight: 600, fontSize: '14px' }}>Bus 07 Capacity &amp; Scan (Simulated)</span>
                  <StatusBadge
                    label={qrScanned ? 'Boarded (Duplicate Guard Active)' : 'Awaiting Scan'}
                    tone={qrScanned ? 'success' : 'info'}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <ProgressBar
                    label={`Student Seats (${qrScanned ? 45 : 44} / 60)`}
                    value={qrScanned ? 45 : 44}
                    max={60}
                    tone="info"
                  />
                  <ProgressBar
                    label="Faculty Seats incl. Incharge (6 / 10)"
                    value={6}
                    max={10}
                    tone="success"
                  />
                </div>
              </div>
            </div>

            {/* Feature 4 & 5: Offline Queue + Vehicle Inspection Gate */}
            <div className="tc-pub-split">
              <div>
                <h3 className="tc-card-heading" style={{ fontSize: '18px', marginBottom: '8px' }}>
                  4. Offline attendance queue &amp; 5. Pre-trip inspection gate
                </h3>
                <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                  Pending boarding records queue locally when connectivity drops (IndexedDB pending
                  integration). Mandatory pre-trip checks block trip start if critical issues exist.
                </p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<RefreshCw size={14} />}
                    onClick={() => setOfflinePending((n) => (n === 0 ? 2 : 0))}
                  >
                    {offlinePending > 0 ? `Simulate Sync (${offlinePending} pending)` : 'Queue 2 Offline Records'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setBrakesReady((v) => !v)}>
                    {brakesReady ? 'Simulate Brake Defect' : 'Resolve Brake Check'}
                  </Button>
                </div>
              </div>
              <div className="tc-pub-panel">
                <div className="tc-pub-list-row">
                  <span style={{ fontSize: '13.5px', fontWeight: 500 }}>Offline Queue Status (Demo)</span>
                  <StatusBadge
                    label={offlinePending > 0 ? `${offlinePending} Pending Sync` : 'Synced'}
                    tone={offlinePending > 0 ? 'warning' : 'success'}
                  />
                </div>
                <div className="tc-pub-list-row">
                  <span style={{ fontSize: '13.5px', fontWeight: 500 }}>Pre-Trip Brake Inspection</span>
                  <StatusBadge
                    label={brakesReady ? 'Pass — Trip Allowed' : 'Critical — Dispatch Blocked'}
                    tone={brakesReady ? 'success' : 'danger'}
                  />
                </div>
              </div>
            </div>

            {/* Feature 6 & 7: Route Disruption + Breakdown Recovery */}
            <div className="tc-pub-split tc-pub-split--reverse">
              <div>
                <h3 className="tc-card-heading" style={{ fontSize: '18px', marginBottom: '8px' }}>
                  6. Route disruption management &amp; 7. Breakdown recovery
                </h3>
                <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                  Drivers and incharges report traffic delays, road construction, or breakdowns to
                  the admin queue. Deterministic rules screen standby vehicles by readiness and
                  capacity before Transport Admin approval.
                </p>
                <Button
                  size="sm"
                  variant={recoveryApproved ? 'secondary' : 'primary'}
                  onClick={() => setRecoveryApproved((v) => !v)}
                >
                  {recoveryApproved ? 'Reset Recovery Preview' : 'Preview Admin Dispatch Approval'}
                </Button>
              </div>
              <div className="tc-pub-panel">
                <div className="tc-pub-list-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13.5px' }}>Bus 14 Standby Screening</div>
                    <div className="tc-supporting-text">70 seats • Readiness confirmed • Capacity fit</div>
                  </div>
                  <StatusBadge
                    label={recoveryApproved ? 'Approved (Demo)' : 'Awaiting Approval'}
                    tone={recoveryApproved ? 'success' : 'warning'}
                  />
                </div>
                <div className="tc-pub-list-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13.5px' }}>Bus 19 Screening</div>
                    <div className="tc-supporting-text">Excluded: open critical brake maintenance</div>
                  </div>
                  <StatusBadge label="Blocked" tone="danger" />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. HOW IT WORKS SECTION (9-Stage Connected Workflow) */}
      <section id="how-it-works" className="tc-pub-section">
        <Container>
          <div style={{ maxWidth: '700px', marginBottom: '28px' }}>
            <div className="tc-pub-eyebrow">Daily Transportation Lifecycle</div>
            <h2 className="tc-section-heading" style={{ marginBottom: '8px' }}>
              Nine connected stages from assignment to reporting
            </h2>
            <p className="tc-supporting-text">
              Select any stage along the connected workflow to inspect the responsible role and
              operational action.
            </p>
          </div>

          <div className="tc-pub-timeline-rail" role="tablist" aria-label="Transportation workflow stages">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const isActive = idx === activeStageIdx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveStageIdx(idx)}
                  className={`tc-pub-stage-btn ${isActive ? 'tc-pub-stage-btn--active' : ''}`}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>

          <div className="tc-pub-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ maxWidth: '680px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-primary-navy)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Responsible Role: {activeStage.role}
                </div>
                <h3 className="tc-section-heading" style={{ marginTop: '4px', marginBottom: '8px' }}>
                  {activeStage.label}
                </h3>
                <p className="tc-body-text" style={{ fontWeight: 500, marginBottom: '6px' }}>
                  {activeStage.action}
                </p>
                <p className="tc-supporting-text">{activeStage.detail}</p>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={activeStageIdx === 0}
                  onClick={() => setActiveStageIdx((i) => Math.max(0, i - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={activeStageIdx === WORKFLOW_STAGES.length - 1}
                  onClick={() => setActiveStageIdx((i) => Math.min(WORKFLOW_STAGES.length - 1, i + 1))}
                >
                  Next Stage
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 5. CONTACT SECTION */}
      <section id="contact" className="tc-pub-section tc-pub-section--white">
        <Container>
          <div className="tc-pub-split" style={{ alignItems: 'start' }}>
            <div className="tc-pub-panel">
              <div className="tc-pub-eyebrow">Transport Support</div>
              <h2 className="tc-card-heading" style={{ fontSize: '18px', marginBottom: '4px' }}>
                Transport Office Inquiry (Local Draft)
              </h2>
              <p className="tc-supporting-text" style={{ marginBottom: '16px' }}>
                Validates inputs locally as a demonstration draft until backend ticket submission is
                connected.
              </p>

              <form onSubmit={handleContactSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Input
                  label="Name"
                  value={contactName}
                  onChange={(e) => {
                    setContactName(e.target.value);
                    setContactSubmitted(false);
                  }}
                  placeholder="Enter your full name"
                  error={contactErrors.name}
                  required
                />
                <Input
                  label="Institutional Email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    setContactSubmitted(false);
                  }}
                  placeholder="Enter your institutional email"
                  error={contactErrors.email}
                  required
                />
                <Select
                  label="Inquiry Category"
                  value={contactCategory}
                  onChange={(e) => setContactCategory(e.target.value)}
                  options={[
                    { value: 'route', label: 'Route & Schedule Inquiry' },
                    { value: 'qr', label: 'Institutional ID & QR Pass' },
                    { value: 'account', label: 'Account Assistance' },
                  ]}
                />
                <Textarea
                  label="Message"
                  value={contactMessage}
                  onChange={(e) => {
                    setContactMessage(e.target.value);
                    setContactSubmitted(false);
                  }}
                  placeholder="Describe your inquiry..."
                  error={contactErrors.message}
                  required
                />
                {contactSubmitted && (
                  <Alert variant="info" title="Demonstration Draft Validated">
                    Inquiry validated locally. Backend submission is not connected yet.
                  </Alert>
                )}
                <Button type="submit" variant="primary">
                  Submit Inquiry Draft
                </Button>
              </form>
            </div>

            <div className="tc-pub-panel">
              <h2 className="tc-card-heading" style={{ fontSize: '18px', marginBottom: '12px' }}>
                Frequently Asked Questions
              </h2>
              {SUPPORT_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="tc-pub-list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        background: 'none',
                        border: 0,
                        padding: 0,
                        textAlign: 'left',
                        fontWeight: 600,
                        fontSize: '14px',
                        color: 'var(--color-text-primary)',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{item.q}</span>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {isOpen && <p className="tc-supporting-text">{item.a}</p>}
                  </div>
                );
              })}

              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--color-border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <span className="tc-supporting-text" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={15} color="var(--color-status-success)" />
                  <span>Already have institutional credentials?</span>
                </span>
                <Link to="/login">
                  <Button size="sm" variant="outline" rightIcon={<ArrowRight size={14} />}>
                    Login Portal
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Home;
