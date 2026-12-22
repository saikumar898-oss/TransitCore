import React from 'react';
import { AnimatedCard } from './AnimatedCard';

export interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  delay?: number;
  as?: 'article' | 'section' | 'div';
  padded?: boolean;
}

/**
 * Reusable cursor-illuminated card. Composes AnimatedCard so entrance,
 * stagger and reduced-motion behavior stay consistent across the app.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className,
  contentClassName,
  delay = 0,
  as = 'article',
  padded = true,
}) => (
  <AnimatedCard
    as={as}
    spotlight
    padded={padded}
    delay={delay}
    className={className}
    contentClassName={contentClassName}
  >
    {children}
  </AnimatedCard>
);
