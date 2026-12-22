import React, { useEffect, useState } from 'react';
import { useReducedMotion, useSpring } from 'framer-motion';

/** Counts up on first mount and smoothly follows later value updates. */
export const AnimatedCounter: React.FC<{ value: number }> = ({ value }) => {
  const reduced = useReducedMotion();
  const spring = useSpring(reduced ? value : 0, { stiffness: 90, damping: 22, mass: 0.6 });
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    spring.set(value);
  }, [reduced, spring, value]);

  useEffect(() => {
    if (reduced) return;
    return spring.on('change', (next) => setDisplay(Math.round(next)));
  }, [reduced, spring]);

  return <>{display}</>;
};
