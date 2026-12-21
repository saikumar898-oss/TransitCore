import React from 'react';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => {
  return (
    <div className="tc-state-box">
      <div
        className="tc-state-box__icon"
        style={{ backgroundColor: 'var(--color-soft-blue)', color: 'var(--color-primary-navy)' }}
        aria-hidden="true"
      >
        {icon ?? <Inbox size={20} />}
      </div>
      <h3 className="tc-card-heading">{title}</h3>
      {description && (
        <p className="tc-supporting-text" style={{ maxWidth: '420px' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 'var(--space-2)' }}>{action}</div>}
    </div>
  );
};
