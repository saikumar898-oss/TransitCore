import React from 'react';
import { AnimatedCard } from '../visuals';
import { cn } from '../../utils/cn';

export interface CardProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  flush?: boolean;
  className?: string;
  delay?: number;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  action,
  flush = false,
  className,
  delay = 0,
  children,
}) => {
  return (
    <AnimatedCard
      as="section"
      spotlight
      padded={false}
      delay={delay}
      contentClassName="tc-card__inner"
      className={cn('tc-card', flush && 'tc-card--flush', className)}
    >
      {(title || subtitle || action) && (
        <div
          className="tc-card__header"
          style={flush ? { padding: 'var(--card-padding) var(--card-padding) 0' } : undefined}
        >
          <div>
            {title && <h3 className="tc-card-heading">{title}</h3>}
            {subtitle && <p className="tc-card__subtitle">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </AnimatedCard>
  );
};
