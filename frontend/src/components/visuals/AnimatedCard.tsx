import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../utils/cn';
import { useStaggerIndex } from './stagger';

export type AnimatedCardElement = 'article' | 'section' | 'div';

export interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  delay?: number;
  as?: AnimatedCardElement;
  /** Adds the cursor-following spotlight layer. */
  spotlight?: boolean;
  /** Applies the default 24px spotlight content padding. Cards manage their own padding by leaving this false. */
  padded?: boolean;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

/**
 * Shared card animation primitive:
 * - reveals once on first view (never replays on Firebase data updates)
 * - staggers automatically inside ResponsiveGrid
 * - optional cursor-following navy/blue spotlight with pointer-events disabled
 * - respects prefers-reduced-motion
 */
export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  className,
  contentClassName,
  delay = 0,
  as = 'div',
  spotlight = false,
  padded = false,
  style,
  ariaLabel,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const staggerIndex = useStaggerIndex();
  const [spot, setSpot] = useState({ x: 0, y: 0, active: false });

  const MotionTag = motion[as] as typeof motion.div;

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!spotlight || reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setSpot({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (!spotlight) return;
    setSpot((prev) => ({ ...prev, active: false }));
  };

  const computedDelay = delay + staggerIndex * 0.06;

  return (
    <MotionTag
      ref={cardRef}
      aria-label={ariaLabel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, delay: computedDelay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'tc-animated-card',
        spotlight && 'tc-spotlight-card',
        spotlight && spot.active && 'tc-spotlight-card--active',
        className
      )}
      style={
        {
          ...style,
          ...(spotlight
            ? {
                '--spot-x': `${spot.x}px`,
                '--spot-y': `${spot.y}px`,
              }
            : {}),
        } as React.CSSProperties
      }
    >
      {spotlight && <div className="tc-spotlight-card__glow" aria-hidden="true" />}
      {spotlight || contentClassName ? (
        <div
          className={cn(
            'tc-spotlight-card__content',
            !padded && 'tc-spotlight-card__content--flush',
            contentClassName
          )}
        >
          {children}
        </div>
      ) : (
        children
      )}
    </MotionTag>
  );
};
