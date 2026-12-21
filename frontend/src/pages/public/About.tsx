import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import campusBoardingSvg from '../../assets/campus-boarding.svg';
import campusBusHeroSvg from '../../assets/campus-bus-hero.svg';
import { Container } from '../../components/common';
import { Button } from '../../components/ui';

const PROBLEM_SOLUTION_PAIRS = [
  {
    problem: 'Students wait at stops without knowing whether a bus is delayed, rerouted, or full.',
    solution: 'Dual GPS verification and live seat counts give clear arrival and capacity visibility.',
  },
  {
    problem: 'Paper attendance registers are slow, error-prone, and disconnected from fleet records.',
    solution: 'Institutional ID QR scanning with audited manual fallback logs boarding in seconds.',
  },
  {
    problem: 'Network dead zones along campus corridors drop attendance or location updates.',
    solution: 'Offline queues preserve boarding and incident records locally until connectivity returns.',
  },
  {
    problem: 'Vehicle breakdowns or safety issues trigger ad-hoc phone calls and delayed transfers.',
    solution: 'Pre-trip safety gates and rule-based replacement screening coordinate recovery.',
  },
];

const STAKEHOLDER_CONNECTIONS = [
  {
    actor: 'Transport Admin',
    action: 'Publishes daily vehicle, driver, incharge, and route assignments.',
  },
  {
    actor: 'Driver',
    action: 'Confirms pre-trip inspection readiness and shares foreground trip GPS.',
  },
  {
    actor: 'Bus Incharge',
    action: 'Validates passenger QR boarding, seat pools, and secondary GPS stream.',
  },
  {
    actor: 'Student & Faculty',
    action: 'Receives verified bus status, stop ETA, and attendance confirmation.',
  },
];

export const About: React.FC = () => {
  return (
    <div>
      {/* Editorial Intro */}
      <section className="tc-pub-hero">
        <Container>
          <div className="tc-pub-split">
            <div>
              <div className="tc-pub-eyebrow">Why TransitCore Exists</div>
              <h1 className="tc-pub-hero-title" style={{ fontSize: 'clamp(1.875rem, 3vw, 2.5rem)' }}>
                Replacing fragmented campus bus routines with accountable operations.
              </h1>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                College transportation teams coordinate dozens of daily routes, hundreds of student
                and faculty commuters, and strict morning arrival windows—often relying on phone
                calls, paper logs, and unverified location guesses. TransitCore brings every
                stakeholder onto a single institutional workflow.
              </p>
              <Link to="/how-it-works">
                <Button variant="primary" rightIcon={<ArrowRight size={16} />}>
                  See the Daily Lifecycle
                </Button>
              </Link>
            </div>

            <div className="tc-pub-media-frame">
              <img
                src={campusBusHeroSvg}
                alt="Campus shuttle bus at institutional transit bay"
                className="tc-pub-media-img"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Problem to Solution Composition */}
      <section className="tc-pub-section">
        <Container>
          <div style={{ maxWidth: '640px', marginBottom: '28px' }}>
            <div className="tc-pub-eyebrow">Problem to Solution</div>
            <h2 className="tc-section-heading">
              Operational gaps addressed by TransitCore
            </h2>
          </div>

          <div className="tc-pub-panel">
            {PROBLEM_SOLUTION_PAIRS.map((pair, index) => (
              <div
                key={index}
                className="tc-pub-list-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '20px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <XCircle size={17} color="var(--color-status-danger)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span className="tc-supporting-text" style={{ color: 'var(--color-text-primary)' }}>
                    {pair.problem}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <CheckCircle2 size={17} color="var(--color-status-success)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span className="tc-supporting-text" style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>
                    {pair.solution}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Stakeholder Connection Visual */}
      <section className="tc-pub-section tc-pub-section--white">
        <Container>
          <div className="tc-pub-split tc-pub-split--reverse">
            <div>
              <div className="tc-pub-eyebrow">Stakeholder Alignment</div>
              <h2 className="tc-section-heading" style={{ marginBottom: '12px' }}>
                How all four roles stay synchronized
              </h2>
              <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                Instead of isolated spreadsheets or messaging groups, each operational step updates
                the shared trip record—so drivers, incharges, students, and administrators see the
                same vehicle readiness, occupancy, and incident status.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {STAKEHOLDER_CONNECTIONS.map((item) => (
                  <div
                    key={item.actor}
                    style={{
                      padding: '12px 14px',
                      borderLeft: '3px solid var(--color-primary-navy)',
                      backgroundColor: 'var(--color-dashboard-bg)',
                      borderRadius: '0 6px 6px 0',
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-primary-navy)' }}>
                      {item.actor}
                    </div>
                    <div className="tc-supporting-text" style={{ marginTop: '2px' }}>
                      {item.action}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="tc-pub-media-frame">
              <img
                src={campusBoardingSvg}
                alt="Coordinated boarding verification at a campus bus stop"
                className="tc-pub-media-img"
              />
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default About;
