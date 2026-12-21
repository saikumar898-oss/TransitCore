import React from 'react';
import { cn } from '../../utils/cn';

export interface CardProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  flush?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  action,
  flush = false,
  className,
  children,
}) => {
  return (
    <section className={cn('tc-card', flush && 'tc-card--flush', className)}>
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
    </section>
  );
};
