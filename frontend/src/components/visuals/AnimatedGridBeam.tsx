import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface BeamPath {
  id: string;
  d: string;
  duration: number;
  delay: number;
  repeatDelay: number;
  stroke: string;
}

const ROUTE_PATHS = [
  'M -40 160 H 220 Q 260 160 260 200 V 380 Q 260 420 300 420 H 620',
  'M 1480 120 H 1210 Q 1170 120 1170 160 V 320 Q 1170 360 1130 360 H 860',
  'M 180 920 V 640 Q 180 600 220 600 H 470 Q 510 600 510 560 V 480',
  'M 1460 760 H 1120 Q 1080 760 1080 720 V 540 Q 1080 500 1040 500 H 920',
  'M 540 -20 V 140 Q 540 180 580 180 H 900 Q 940 180 940 140 V -20',
  'M 420 920 V 760 Q 420 720 460 720 H 980 Q 1020 720 1020 760 V 920',
];

const BEAM_PATHS: BeamPath[] = [
  {
    id: 'beam-nw',
    d: ROUTE_PATHS[0],
    duration: 5.5,
    delay: 0.4,
    repeatDelay: 2.8,
    stroke: '#2563EB',
  },
  {
    id: 'beam-ne',
    d: ROUTE_PATHS[1],
    duration: 6.2,
    delay: 1.8,
    repeatDelay: 3.1,
    stroke: '#143B70',
  },
  {
    id: 'beam-sw',
    d: ROUTE_PATHS[2],
    duration: 5.8,
    delay: 2.6,
    repeatDelay: 3.4,
    stroke: '#3B82F6',
  },
  {
    id: 'beam-se',
    d: ROUTE_PATHS[3],
    duration: 6.4,
    delay: 1.0,
    repeatDelay: 2.9,
    stroke: '#2563EB',
  },
];

const ROUTE_NODES = [
  { cx: 260, cy: 200, r: 4 },
  { cx: 260, cy: 380, r: 3.5 },
  { cx: 1170, cy: 160, r: 4 },
  { cx: 1170, cy: 320, r: 3.5 },
  { cx: 180, cy: 640, r: 3.5 },
  { cx: 470, cy: 600, r: 4 },
  { cx: 1080, cy: 720, r: 3.5 },
  { cx: 1080, cy: 540, r: 4 },
  { cx: 580, cy: 180, r: 3 },
  { cx: 900, cy: 180, r: 3 },
  { cx: 460, cy: 720, r: 3 },
  { cx: 980, cy: 720, r: 3 },
];

export const AnimatedGridBeam: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <div className="tc-grid-beam" aria-hidden="true">
      <div className="tc-grid-beam__grid" />
      <svg
        className="tc-grid-beam__svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Subtle static abstract transit routes */}
        {ROUTE_PATHS.map((d, idx) => (
          <path
            key={`route-${idx}`}
            d={d}
            className="tc-grid-beam__path"
          />
        ))}

        {/* Restrained animated light beams along selected route lines */}
        {!prefersReduced &&
          BEAM_PATHS.map((beam) => (
            <motion.path
              key={beam.id}
              d={beam.d}
              stroke={beam.stroke}
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: 0.16, pathOffset: -0.16, opacity: 0 }}
              animate={{
                pathOffset: [-0.16, 1.05],
                opacity: [0, 0.72, 0.72, 0],
              }}
              transition={{
                duration: beam.duration,
                delay: beam.delay,
                repeat: Infinity,
                repeatDelay: beam.repeatDelay,
                ease: 'easeInOut',
              }}
            />
          ))}

        {/* Circular connection nodes */}
        {ROUTE_NODES.map((node, idx) => (
          <g key={`node-${idx}`}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r={node.r + 3.5}
              fill="rgba(37, 99, 235, 0.08)"
            />
            <circle
              cx={node.cx}
              cy={node.cy}
              r={node.r}
              fill="#FFFFFF"
              stroke="#60A5FA"
              strokeWidth="1.5"
            />
          </g>
        ))}
      </svg>
      <div className="tc-grid-beam__vignette" />
    </div>
  );
};
