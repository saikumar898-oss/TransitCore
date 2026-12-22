import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface JourneyStage {
  id: string;
  label: string;
  role: string;
  action: string;
  detail: string;
}

export const JourneyTimeline: React.FC<{ stages: JourneyStage[] }> = ({ stages }) => {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const progress = stages.length <= 1 ? 1 : active / (stages.length - 1);

  return (
    <div className="tc-journey">
      <div className="tc-journey__rail" aria-hidden="true">
        <motion.span
          className="tc-journey__rail-fill"
          initial={false}
          animate={{ scaleY: progress }}
          transition={reduced ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <ol>
        {stages.map((stage, index) => (
          <motion.li
            key={stage.id}
            initial={reduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.65 }}
            onViewportEnter={() => setActive(index)}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{stage.label}</strong>
              <small>{stage.role}</small>
            </button>
            {index === active && (
              <div className="tc-journey__detail">
                <p>{stage.action}</p>
                <p>{stage.detail}</p>
              </div>
            )}
          </motion.li>
        ))}
      </ol>
    </div>
  );
};
