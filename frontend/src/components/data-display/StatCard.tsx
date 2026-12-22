import React from 'react';
import { AnimatedCard } from '../visuals';
import { AnimatedCounter } from '../visuals/AnimatedCounter';
import { cn } from '../../utils/cn';
import type { ToneVariant } from '../../types/ui';

export interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  icon?: React.ReactNode;
  tone?: ToneVariant;
  className?: string;
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  meta,
  icon,
  tone = 'info',
  className,
  delay = 0,
}) => {
  return (
    <AnimatedCard
      as="article"
      spotlight
      padded={false}
      delay={delay}
      className={cn('tc-stat-card', className)}
    >
      <div>
        <div className="tc-stat-card__label">{label}</div>
        <div className="tc-stat-card__value">
          {typeof value === 'number' ? <AnimatedCounter value={value} /> : value}
        </div>
        {meta && <div className="tc-stat-card__meta">{meta}</div>}
      </div>
      {icon && (
        <div className={cn('tc-stat-card__icon', `tc-stat-card__icon--${tone}`)} aria-hidden="true">
          {icon}
        </div>
      )}
    </AnimatedCard>
  );
};
