import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export interface ScrollStageContainerProps {
  children: React.ReactNode;
}

/**
 * Scroll-driven 3D perspective container inspired by 21st.dev Container Scroll
 * animations, using GPU-friendly transforms and reduced-motion fallbacks.
 */
export const ScrollStageContainer: React.FC<ScrollStageContainerProps> = ({ children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [10, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.85, 0.96, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  if (prefersReduced) {
    return <div ref={containerRef}>{children}</div>;
  }

  return (
    <div ref={containerRef} className="tc-scroll-perspective">
      <motion.div
        style={{
          rotateX,
          scale,
          opacity,
          y,
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};
