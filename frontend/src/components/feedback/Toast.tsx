import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { IconButton } from '../ui/IconButton';
import type { ToneVariant } from '../../types/ui';

export interface ToastProps {
  title: string;
  description?: string;
  variant?: Exclude<ToneVariant, 'neutral'>;
  onClose?: () => void;
}

const BORDER_COLOR: Record<Exclude<ToneVariant, 'neutral'>, string> = {
  info: 'var(--color-status-info)',
  success: 'var(--color-status-success)',
  warning: 'var(--color-status-warning)',
  danger: 'var(--color-status-danger)',
};

export const Toast: React.FC<ToastProps> = ({
  title,
  description,
  variant = 'info',
  onClose,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: 8 }}
      transition={{ duration: 0.18 }}
      className="tc-toast"
      style={{ borderLeftColor: BORDER_COLOR[variant] }}
    >
      <div>
        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text-primary)' }}>
          {title}
        </div>
        {description && (
          <div className="tc-supporting-text" style={{ marginTop: '2px' }}>
            {description}
          </div>
        )}
      </div>
      {onClose && (
        <IconButton
          label="Dismiss notification"
          size="sm"
          icon={<X size={16} />}
          onClick={onClose}
        />
      )}
    </motion.div>
  );
};
