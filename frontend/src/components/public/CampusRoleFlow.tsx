import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BusFront, ClipboardCheck, ShieldCheck, UserRound } from 'lucide-react';

const ROLES = [
  {
    title: 'Student',
    icon: UserRound,
    problem: 'Stops, delays, and full buses are visible only after someone is already waiting.',
    action: 'Sees the assigned bus, the next stop, and remaining seats before leaving for pickup.',
  },
  {
    title: 'Driver',
    icon: BusFront,
    problem: 'A trip can leave without a recorded inspection or a shared location.',
    action: 'Completes the pre-trip inspection, starts the shift, and reports a fault from the road.',
  },
  {
    title: 'Bus Incharge',
    icon: ClipboardCheck,
    problem: 'Paper registers drift from the seat count and cannot be checked later.',
    action: 'Scans the institutional ID, keeps attendance current, and shares the second GPS stream.',
  },
  {
    title: 'Transport Admin',
    icon: ShieldCheck,
    problem: 'Breakdowns turn into phone calls because no one shares the same trip record.',
    action: 'Compares both location signals and approves a screened replacement when a bus is withdrawn.',
  },
] as const;

export const CampusRoleFlow: React.FC = () => {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const role = ROLES[active];

  return (
    <div className="tc-role-flow">
      <svg className="tc-role-flow__paths" viewBox="0 0 640 72" aria-hidden="true">
        <motion.path
          d="M40 36 H600"
          fill="none"
          stroke="#143B70"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        {[80, 240, 400, 560].map((x, index) => (
          <motion.circle
            key={x}
            cx={x}
            cy="36"
            r={index === active ? 7 : 4}
            fill={index === active ? '#143B70' : '#ffffff'}
            stroke="#143B70"
            strokeWidth="2"
            initial={false}
            animate={{ r: index === active ? 7 : 4 }}
            transition={{ duration: 0.25 }}
          />
        ))}
      </svg>
      <div className="tc-role-flow__nodes" role="tablist" aria-label="Campus roles">
        {ROLES.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={index === active}
              className={index === active ? 'is-active' : undefined}
              onClick={() => setActive(index)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>
      <div className="guide-roles">
        {ROLES.map((item, index) => {
          const open = index === active;
          return (
            <div key={item.title}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setActive(open ? -1 : index)}
              >
                <span>{item.title}</span>
                <span aria-hidden="true">{open ? '–' : '+'}</span>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    key="detail"
                    initial={reduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={reduced ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    style={{ overflow: 'hidden' }}
                  >
                    <p>
                      <strong>Problem. </strong>
                      {item.problem}
                    </p>
                    <p>
                      <strong>TransitCore. </strong>
                      {item.action}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      <p className="tc-supporting-text" aria-live="polite">
        {role ? `${role.title} stays on the same trip record as the other three roles.` : 'Select a role to see its part of the trip.'}
      </p>
    </div>
  );
};
