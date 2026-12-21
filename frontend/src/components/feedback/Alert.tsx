import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { ToneVariant } from '../../types/ui';

export interface AlertProps {
  title?: string;
  children: React.ReactNode;
  variant?: Exclude<ToneVariant, 'neutral'>;
  action?: React.ReactNode;
  className?: string;
}

const ALERT_ICONS: Record<Exclude<ToneVariant, 'neutral'>, React.ReactNode> = {
  info: <Info size={18} />,
  success: <CheckCircle2 size={18} />,
  warning: <AlertTriangle size={18} />,
  danger: <AlertCircle size={18} />,
};

export const Alert: React.FC<AlertProps> = ({
  title,
  children,
  variant = 'info',
  action,
  className,
}) => {
  return (
    <div role="alert" className={cn('tc-alert', `tc-alert--${variant}`, className)}>
      <span aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }}>
        {ALERT_ICONS[variant]}
      </span>
      <div style={{ flex: 1 }}>
        {title && <div style={{ fontWeight: 600, marginBottom: '2px' }}>{title}</div>}
        <div>{children}</div>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};
