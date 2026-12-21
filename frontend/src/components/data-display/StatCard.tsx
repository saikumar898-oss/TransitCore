import React from 'react';
import { cn } from '../../utils/cn';
import type { ToneVariant } from '../../types/ui';

export interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  icon?: React.ReactNode;
  tone?: ToneVariant;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  meta,
  icon,
  tone = 'info',
  className,
}) => {
  return (
    <article className={cn('tc-stat-card', className)}>
      <div>
        <div className="tc-stat-card__label">{label}</div>
        <div className="tc-stat-card__value">{value}</div>
        {meta && <div className="tc-stat-card__meta">{meta}</div>}
      </div>
      {icon && (
        <div className={cn('tc-stat-card__icon', `tc-stat-card__icon--${tone}`)} aria-hidden="true">
          {icon}
        </div>
      )}
    </article>
  );
};
