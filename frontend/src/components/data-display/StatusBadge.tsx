import React from 'react';
import { cn } from '../../utils/cn';
import type { ToneVariant } from '../../types/ui';

export interface StatusBadgeProps {
  label: string;
  tone?: ToneVariant;
  showDot?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
  showDot = true,
  className,
}) => {
  return (
    <span className={cn('tc-badge', `tc-badge--${tone}`, className)}>
      {showDot && <span className="tc-status-dot" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
};
