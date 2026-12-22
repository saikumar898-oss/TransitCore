import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface AnimatedProgressProps {
  value: number;
  className?: string;
  style?: React.CSSProperties;
}

/** Width follows the latest percentage without remounting the bar. */
export const AnimatedProgress: React.FC<AnimatedProgressProps> = ({ value, className, style }) => {
  const reduced = useReducedMotion();
  const width = `${Math.min(100, Math.max(0, value))}%`;
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduced ? false : { width: 0 }}
      animate={{ width }}
      transition={reduced ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    />
  );
};
