import React from 'react';
import { cn } from '../../utils/cn';
import type { ToneVariant } from '../../types/ui';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: ToneVariant;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className,
}) => {
  return <span className={cn('tc-badge', `tc-badge--${variant}`, className)}>{children}</span>;
};
