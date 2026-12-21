import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BusFront,
  GraduationCap,
  Navigation,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

const TOP_LEFT_PATH = 'M 100 0 C 100 32, 200 24, 200 58';
const TOP_RIGHT_PATH = 'M 300 0 C 300 32, 200 24, 200 58';
const BOTTOM_LEFT_PATH = 'M 200 0 C 200 34, 100 26, 100 58';
const BOTTOM_RIGHT_PATH = 'M 200 0 C 200 34, 300 26, 300 58';

interface SignalBeamProps {
  d: string;
  color: string;
  delay: number;
  duration: number;
  staticMode: boolean;
}

const SignalBeam: React.FC<SignalBeamProps> = ({ d, color, delay, duration, staticMode }) => (
  <>
    <path
      d={d}
      stroke="var(--color-border-default)"
      strokeWidth="1.75"
      vectorEffect="non-scaling-stroke"
      fill="none"
    />
    <path
      d={d}
      stroke={color}
      strokeOpacity="0.24"
      strokeWidth="1.75"
      vectorEffect="non-scaling-stroke"
      fill="none"
    />
    {!staticMode && (
      <motion.path
        d={d}
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        fill="none"
        initial={{ pathLength: 0.22, pathOffset: -0.22, opacity: 0 }}
        animate={{
          pathOffset: [-0.22, 1.04],
          opacity: [0, 1, 1, 0],
        }}
        transition={{
          duration,
          delay,
          repeat: Infinity,
          repeatDelay: 1.1,
          ease: 'easeInOut',
        }}
      />
    )}
  </>
);

export const TransitConnectivityDiagram: React.FC = () => {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <div
      className="tc-connectivity"
      role="img"
      aria-label="Conceptual TransitCore connectivity diagram: Driver GPS and Incharge GPS send independent signals to TransitCore for verification, which delivers updates to Student and Transport Admin."
    >
      <div className="tc-connectivity__grid-bg" aria-hidden="true" />

      <div className="tc-connectivity__stage">
        {/* Top Row: Two Independent GPS Sources */}
        <div className="tc-connectivity__row">
          <div className="tc-conn-node">
            <span className="tc-conn-node__icon tc-conn-node__icon--source" aria-hidden="true">
              <Navigation size={18} />
            </span>
            <div className="tc-conn-node__body">
              <div className="tc-conn-node__title">Driver GPS</div>
              <div className="tc-conn-node__meta">Source stream A</div>
            </div>
          </div>

          <div className="tc-conn-node">
            <span className="tc-conn-node__icon tc-conn-node__icon--source" aria-hidden="true">
              <UserCheck size={18} />
            </span>
            <div className="tc-conn-node__body">
              <div className="tc-conn-node__title">Incharge GPS</div>
              <div className="tc-conn-node__meta">Source stream B</div>
            </div>
          </div>
        </div>

        {/* Upper Converging Signal Paths */}
        <div className="tc-connectivity__connector" aria-hidden="true">
          <svg
            viewBox="0 0 400 58"
            className="tc-connectivity__svg"
            preserveAspectRatio="none"
          >
            <SignalBeam
              d={TOP_LEFT_PATH}
              color="#2563EB"
              delay={0}
              duration={2.4}
              staticMode={prefersReduced}
            />
            <SignalBeam
              d={TOP_RIGHT_PATH}
              color="#143B70"
              delay={0.45}
              duration={2.4}
              staticMode={prefersReduced}
            />
          </svg>
          <span className="tc-conn-dot tc-conn-dot--blue" style={{ left: '25%', top: 0 }} />
          <span className="tc-conn-dot tc-conn-dot--navy" style={{ left: '75%', top: 0 }} />
          <span className="tc-conn-dot tc-conn-dot--navy" style={{ left: '50%', bottom: 0 }} />
        </div>

        {/* Center Node: TransitCore Verification Core */}
        <div className="tc-connectivity__center-wrap">
          <div className="tc-conn-hub">
            {!prefersReduced && (
              <motion.span
                className="tc-conn-hub__ring"
                aria-hidden="true"
                initial={{ scale: 0.96, opacity: 0.45 }}
                animate={{ scale: 1.12, opacity: 0 }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              />
            )}
            <span className="tc-conn-hub__icon" aria-hidden="true">
              <BusFront size={22} />
            </span>
            <div className="tc-conn-hub__body">
              <div className="tc-conn-hub__title">TransitCore</div>
              <div className="tc-conn-hub__meta">
                <ShieldCheck size={13} aria-hidden="true" />
                <span>Signal verification</span>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Distributing Verified Paths */}
        <div className="tc-connectivity__connector" aria-hidden="true">
          <svg
            viewBox="0 0 400 58"
            className="tc-connectivity__svg"
            preserveAspectRatio="none"
          >
            <SignalBeam
              d={BOTTOM_LEFT_PATH}
              color="#2563EB"
              delay={1.25}
              duration={2.4}
              staticMode={prefersReduced}
            />
            <SignalBeam
              d={BOTTOM_RIGHT_PATH}
              color="#143B70"
              delay={1.45}
              duration={2.4}
              staticMode={prefersReduced}
            />
          </svg>
          <span className="tc-conn-dot tc-conn-dot--navy" style={{ left: '50%', top: 0 }} />
          <span className="tc-conn-dot tc-conn-dot--blue" style={{ left: '25%', bottom: 0 }} />
          <span className="tc-conn-dot tc-conn-dot--navy" style={{ left: '75%', bottom: 0 }} />
        </div>

        {/* Bottom Row: Connected Stakeholders */}
        <div className="tc-connectivity__row">
          <div className="tc-conn-node">
            <span className="tc-conn-node__icon tc-conn-node__icon--target" aria-hidden="true">
              <GraduationCap size={18} />
            </span>
            <div className="tc-conn-node__body">
              <div className="tc-conn-node__title">Student</div>
              <div className="tc-conn-node__meta">Verified journey view</div>
            </div>
          </div>

          <div className="tc-conn-node">
            <span className="tc-conn-node__icon tc-conn-node__icon--target" aria-hidden="true">
              <ShieldCheck size={18} />
            </span>
            <div className="tc-conn-node__body">
              <div className="tc-conn-node__title">Transport Admin</div>
              <div className="tc-conn-node__meta">Fleet coordination</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
