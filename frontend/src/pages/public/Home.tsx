import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { TransitInteractiveHero } from '../../components/public/TransitInteractiveHero';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from 'lucide-react';
import { Container } from '../../components/common';
import { DualGPSBadge, ProgressBar, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';
import {
  AnimatedCounter,
  ScrollStageContainer,
  SpotlightCard,
  TransitConnectivityDiagram,
} from '../../components/visuals';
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
    detail: 'Establishes the daily operational record linking Bus 07 to Route R004 (Srikakulam to AITAM).',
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
    action: 'Closes the active trip safely upon arrival at AITAM Campus, K. Kotturu.',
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

const CAMPUS_ROLES = [
  ['Students and faculty', 'See the assigned bus, the next stop, and remaining seats before leaving for pickup.'],
  ['Drivers', 'Complete the pre-trip inspection, start the shift, and report a fault from the road.'],
  ['Bus incharges', 'Record boarding from the institutional ID and keep attendance current through offline stops.'],
  ['Transport office', 'Compare both location signals and approve a screened replacement when a bus is withdrawn.'],
];

const SUPPORT_FAQS = [
  {
    q: 'How do students and staff obtain login credentials?',
    a: 'TransitCore is a closed institutional platform. Transport Admins provision accounts from verified AITAM institutional records and issue initial credentials securely.',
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
  const [routeDelayed, setRouteDelayed] = useState(false);

  // Interactive Feature States
  const [featureGroup, setFeatureGroup] = useState('All');
  const [activeRole, setActiveRole] = useState(0);
  const [gpsMode, setGpsMode] = useState<GPSTrackingState>('dual_consistent');
  const [qrScanned, setQrScanned] = useState(false);
  const [studentOccupied, setStudentOccupied] = useState(44);
  const [facultyOccupied, setFacultyOccupied] = useState(6);
  const [offlinePending, setOfflinePending] = useState(2);
  const [brakesReady, setBrakesReady] = useState(true);
  const [recoveryApproved, setRecoveryApproved] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  // Contact Draft Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCategory, setContactCategory] = useState('route');
  const [contactMessage, setContactMessage] = useState('');
  const [contactErrors, setContactErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const target = document.getElementById(id);
    if (!target) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
  }, [location.hash]);

  const scrollToFeatures = () => {
    const target = document.getElementById('features');
    if (!target) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - 80),
      behavior: reduced ? 'auto' : 'smooth',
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
      <TransitInteractiveHero onExperienceClick={scrollToFeatures} />

      {/* 2. ABOUT SECTION */}
      <section id="about" className="tc-pub-section">
        <Container>
          <div className="guide-about">
            <div>
              <div className="guide-index">01 / About</div>
              <h2 className="guide-title">One trip.<br/>Four responsibilities.</h2>
              <p className="guide-lede">The driver’s location, the incharge’s boarding register, and the passenger’s arrival estimate belong to the same journey. TransitCore keeps that record together from dispatch until the bus reaches AITAM Campus.</p>
              <div className="guide-roles" aria-label="Explore campus roles">
                {CAMPUS_ROLES.map(([role, detail], index) => <div key={role}>
                  <button aria-expanded={index === activeRole} onClick={() => setActiveRole(index === activeRole ? -1 : index)}>
                    <span>{role}</span>{index === activeRole ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                  </button>
                  <AnimatePresence initial={false}>
                    {index === activeRole && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                      >
                        {detail}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>)}
              </div>
            </div>
            <figure className="guide-figure">
              <div className="guide-index">Location path</div>
              <TransitConnectivityDiagram />
              <figcaption>Driver and bus incharge devices feed one verified location record.</figcaption>
            </figure>
          </div>
        </Container>
      </section>

      {/* 3. PROGRESSIVE 3D SCROLL SEQUENCE OF 6 INTERACTIVE SPOTLIGHT FEATURE CARDS */}
      <section id="features" className="tc-pub-section tc-pub-section--white">
        <Container>
          <div className="guide-index">02 / Capabilities</div>
          <div className="guide-lab-head">
            <div><h2 className="guide-title">What the platform records.</h2>
            <p className="guide-lede">Location checks, boarding, seat limits, and replacement dispatch. The examples below use campus route data so each control is clear before sign-in.</p></div>
            <div className="guide-filter" role="group" aria-label="Filter feature demos">
              {['All', 'Verify', 'Predict', 'Recover'].map(group => <button key={group} aria-pressed={featureGroup === group} onClick={() => setFeatureGroup(group)}>{group}</button>)}
            </div>
          </div>
          <ScrollStageContainer>
          <div className="tc-feature-sequence-grid" data-filter={featureGroup}>
            {/* Card 1: Dual GPS Verification */}
            <SpotlightCard className="lab-verify" delay={0}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <h3 className="tc-card-heading" style={{ fontSize: '17px' }}>
                  Dual GPS Verification
                </h3>
                <DualGPSBadge state={gpsMode} />
              </div>
              <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                Cross-checks Driver and Bus Incharge streams; surfaces last known position when
                offline.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                {(Object.keys(GPS_PREVIEW) as GPSTrackingState[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setGpsMode(mode)}
                    className={`tc-pub-stage-btn ${
                      gpsMode === mode ? 'tc-pub-stage-btn--active' : ''
                    }`}
                    style={{ padding: '6px 10px', fontSize: '12.5px' }}
                  >
                    {GPS_PREVIEW[mode].label}
                  </button>
                ))}
              </div>
              <div
                style={{
                  padding: '12px',
                  backgroundColor: 'var(--color-dashboard-bg)',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                }}
              >
                <div>
                  <strong>Driver:</strong> {activeGps.driver}
                </div>
                <div style={{ marginTop: '4px' }}>
                  <strong>Incharge:</strong> {activeGps.incharge}
                </div>
                <div className="tc-supporting-text" style={{ marginTop: '6px' }}>
                  {activeGps.summary}
                </div>
              </div>
            </SpotlightCard>

            {/* Card 2: Smart QR Boarding */}
            <SpotlightCard className="lab-verify" delay={0.05}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <h3 className="tc-card-heading" style={{ fontSize: '17px' }}>
                  Smart QR Boarding
                </h3>
                <StatusBadge
                  label={qrScanned ? 'Boarded' : 'Ready to scan'}
                  tone={qrScanned ? 'success' : 'info'}
                />
              </div>
              <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                Institutional ID QR verification with manual fallback and duplicate scan prevention.
              </p>
              <div
                style={{
                  padding: '12px',
                  backgroundColor: 'var(--color-dashboard-bg)',
                  borderRadius: '8px',
                  marginBottom: '14px',
                  fontSize: '13px',
                }}
              >
                <div style={{ fontWeight: 600 }}>Sai Kiran Reddy (STU001 • CSE)</div>
                <div className="tc-supporting-text">
                  Token: AITAM-TC-STU001 • Stop: Narasannapeta (R004)
                </div>
              </div>
              <Button size="sm" variant="primary" onClick={() => setQrScanned((v) => !v)}>
                {qrScanned ? 'Clear boarding' : 'Record boarding'}
              </Button>
            </SpotlightCard>

            {/* Card 3: Student and Faculty Seat Capacity */}
            <SpotlightCard className="lab-predict" delay={0.08}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                  gap: '8px',
                }}
              >
                <h3 className="tc-card-heading" style={{ fontSize: '17px' }}>
                  Student and Faculty Seat Capacity
                </h3>
                <span className="tc-supporting-text tc-tabular">
                  Bus 07 (<AnimatedCounter value={studentOccupied + facultyOccupied} /> / 70)
                </span>
              </div>
              <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                Separate student (60) and faculty (10, incl. incharge) quotas enforced
                independently.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                <ProgressBar
                  label={`Student Seats (${studentOccupied} / 60)`}
                  value={studentOccupied}
                  max={60}
                  tone={studentOccupied >= 60 ? 'danger' : 'info'}
                />
                <ProgressBar
                  label={`Faculty Seats incl. Incharge (${facultyOccupied} / 10)`}
                  value={facultyOccupied}
                  max={10}
                  tone={facultyOccupied >= 10 ? 'danger' : 'success'}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setStudentOccupied((n) => Math.min(60, n + 4))}
                >
                  +4 Students
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setFacultyOccupied((n) => Math.min(10, n + 1))}
                >
                  +1 Faculty
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setStudentOccupied(44);
                    setFacultyOccupied(6);
                  }}
                >
                  Reset
                </Button>
              </div>
            </SpotlightCard>

            {/* Card 4: Offline Attendance */}
            <SpotlightCard className="lab-verify" delay={0.11}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                  gap: '8px',
                }}
              >
                <h3 className="tc-card-heading" style={{ fontSize: '17px' }}>
                  Offline Attendance
                </h3>
                <StatusBadge
                  label={offlinePending > 0 ? `${offlinePending} Pending Sync` : 'All Synced'}
                  tone={offlinePending > 0 ? 'warning' : 'success'}
                />
              </div>
              <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                Queues boarding records locally during corridor dead zones without duplicate
                submissions.
              </p>
              <div
                style={{
                  padding: '12px',
                  backgroundColor: 'var(--color-dashboard-bg)',
                  borderRadius: '8px',
                  marginBottom: '14px',
                  fontSize: '13px',
                }}
              >
                {offlinePending > 0
                  ? `${offlinePending} attendance record(s) waiting to sync.`
                  : 'Attendance records are synchronized.'}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setOfflinePending((n) => n + 1)}
                >
                  Queue Record
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<RefreshCw size={14} />}
                  onClick={() => setOfflinePending(0)}
                >
                  Sync records
                </Button>
              </div>
            </SpotlightCard>

            {/* Card 5: Pre-Trip Safety Inspection */}
            <SpotlightCard className="lab-verify" delay={0.14}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                  gap: '8px',
                }}
              >
                <h3 className="tc-card-heading" style={{ fontSize: '17px' }}>
                  Pre-Trip Safety Inspection
                </h3>
                <StatusBadge
                  label={brakesReady ? 'Trip Start Allowed' : 'Dispatch Blocked'}
                  tone={brakesReady ? 'success' : 'danger'}
                />
              </div>
              <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                Mandatory stationary driver checks gate trip start whenever critical issues exist.
              </p>
              <div style={{ marginBottom: '14px' }}>
                <div className="tc-pub-list-row" style={{ padding: '8px 0' }}>
                  <span style={{ fontSize: '13.5px' }}>Engine, tyres &amp; lights</span>
                  <StatusBadge label="Pass" tone="success" />
                </div>
                <div className="tc-pub-list-row" style={{ padding: '8px 0' }}>
                  <span style={{ fontSize: '13.5px' }}>Primary &amp; emergency brakes</span>
                  <StatusBadge
                    label={brakesReady ? 'Pass' : 'Critical'}
                    tone={brakesReady ? 'success' : 'danger'}
                  />
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => setBrakesReady((v) => !v)}>
                {brakesReady ? 'Mark a brake fault' : 'Mark brake check passed'}
              </Button>
            </SpotlightCard>

            {/* Card 6: Intelligent Breakdown Recovery */}
            <SpotlightCard className="lab-recover" delay={0.17}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                  gap: '8px',
                }}
              >
                <h3 className="tc-card-heading" style={{ fontSize: '17px' }}>
                  Intelligent Breakdown Recovery
                </h3>
                <StatusBadge
                  label={recoveryApproved ? 'Replacement Approved' : 'Awaiting Approval'}
                  tone={recoveryApproved ? 'success' : 'warning'}
                />
              </div>
              <p className="tc-supporting-text" style={{ marginBottom: '14px' }}>
                Deterministic readiness and capacity screening requiring Transport Admin dispatch
                approval.
              </p>
              <div style={{ marginBottom: '14px' }}>
                <div className="tc-pub-list-row" style={{ padding: '8px 0' }}>
                  <span style={{ fontSize: '13px' }}>Bus 14 (70 seats, Ready)</span>
                  <StatusBadge
                    label={recoveryApproved ? 'Dispatched' : 'Eligible'}
                    tone="success"
                  />
                </div>
                <div className="tc-pub-list-row" style={{ padding: '8px 0' }}>
                  <span style={{ fontSize: '13px' }}>Bus 19 (Critical brake maint.)</span>
                  <StatusBadge label="Blocked" tone="danger" />
                </div>
              </div>
              <Button
                size="sm"
                variant={recoveryApproved ? 'secondary' : 'primary'}
                onClick={() => setRecoveryApproved((v) => !v)}
              >
                {recoveryApproved ? 'Clear dispatch' : 'Approve Bus 14'}
              </Button>
            </SpotlightCard>
            <SpotlightCard className="lab-recover" delay={0.18}>
              <h3 className="tc-card-heading">Route disruption management</h3>
              <p className="tc-supporting-text" role="status" style={{ margin: '12px 0' }}>
                {routeDelayed ? 'Roadworks reported at Singupuram. Pickup revised to 07:46. Passengers on this route are notified.' : 'Srikakulam corridor is clear. Singupuram pickup is scheduled for 07:42.'}
              </p>
              <Button size="sm" onClick={() => setRouteDelayed(!routeDelayed)}>{routeDelayed ? 'Clear disruption' : 'Report roadworks'}</Button>
            </SpotlightCard>
          </div>
          </ScrollStageContainer>
        </Container>
      </section>

      {/* 4. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="tc-pub-section">
        <Container>
          <div className="guide-index">03 / How it works</div>
          <h2 className="guide-title">A trip, from assignment to report.</h2>
          <p className="guide-lede">Every campus shift follows the same sequence. Select a stage to see who is responsible and what TransitCore records.</p>
          <div className="guide-workflow">
            <div className="guide-stages" role="group" aria-label="Journey stages">
              {WORKFLOW_STAGES.map((stage, idx) => <button key={stage.id} aria-pressed={idx === activeStageIdx} onClick={() => setActiveStageIdx(idx)}>
                <span>{String(idx + 1).padStart(2, '0')}</span>{stage.label}
              </button>)}
            </div>
            <div className="guide-ticket">
              <div className="guide-index">Operational record</div>
              <div aria-live="polite" key={activeStage.id} className="guide-ticket-copy">
                <small>Stage {activeStageIdx + 1} of {WORKFLOW_STAGES.length} · {activeStage.role}</small>
                <h3>{activeStage.label}</h3><p>{activeStage.action}</p><p>{activeStage.detail}</p>
              </div>
              <div className="guide-ticket-actions">
                <button disabled={!activeStageIdx} onClick={() => setActiveStageIdx(i => i - 1)}>Previous</button>
                <button disabled={activeStageIdx === WORKFLOW_STAGES.length - 1} onClick={() => setActiveStageIdx(i => i + 1)}>Next stage <ArrowRight size={14}/></button>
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
              <div className="tc-pub-eyebrow">Transport Office</div>
              <h2 className="tc-card-heading" style={{ fontSize: '18px', marginBottom: '4px' }}>
                Write to the transport office
              </h2>
              <p className="tc-supporting-text" style={{ marginBottom: '16px' }}>
                Route questions, institutional ID passes, and account assistance. Use your
                institutional email so the office can reply.
              </p>

              <form
                onSubmit={handleContactSubmit}
                noValidate
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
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
                  <Alert variant="info" title="Message recorded">
                    Your inquiry has been recorded. A member of the transport office will follow up
                    when messaging is connected.
                  </Alert>
                )}
                <Button type="submit" variant="primary">
                  Send message
                </Button>
              </form>
            </div>

            <div className="tc-pub-panel">
              <h2 className="tc-card-heading" style={{ fontSize: '18px', marginBottom: '12px' }}>
                Common questions
              </h2>
              {SUPPORT_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="tc-pub-list-row"
                    style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}
                  >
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
                    {isOpen && (
                      <motion.p
                        className="tc-supporting-text"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        {item.a}
                      </motion.p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div
            style={{
              marginTop: '36px',
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--color-primary-navy)',
            }}
          >
            Verify. Predict. Recover.
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Home;
