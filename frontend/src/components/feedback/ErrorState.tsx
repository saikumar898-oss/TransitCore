import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load data',
  description = 'An unexpected error occurred while fetching the requested information.',
  onRetry,
}) => {
  return (
    <div className="tc-state-box" role="alert">
      <div
        className="tc-state-box__icon"
        style={{ backgroundColor: 'var(--color-soft-rose)', color: 'var(--color-status-danger)' }}
        aria-hidden="true"
      >
        <AlertTriangle size={20} />
      </div>
      <h3 className="tc-card-heading">{title}</h3>
      <p className="tc-supporting-text" style={{ maxWidth: '420px' }}>
        {description}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
};
