import React from 'react';
import { AnimatedProgress } from '../visuals/AnimatedProgress';
import type { ToneVariant } from '../../types/ui';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  tone?: ToneVariant;
}

const TONE_COLOR: Record<ToneVariant, string> = {
  info: 'var(--color-primary-navy)',
  success: 'var(--color-status-success)',
  warning: 'var(--color-status-warning)',
  danger: 'var(--color-status-danger)',
  neutral: 'var(--color-text-secondary)',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showValue = true,
  tone = 'info',
}) => {
  const safeMax = max <= 0 ? 100 : max;
  const percentage = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div className="tc-progress">
      {(label || showValue) && (
        <div className="tc-progress__header">
          <span>{label}</span>
          {showValue && <span>{percentage}%</span>}
        </div>
      )}
      <div
        className="tc-progress__track"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
      >
        <AnimatedProgress
          className="tc-progress__fill"
          value={percentage}
          style={{ backgroundColor: TONE_COLOR[tone] }}
        />
      </div>
    </div>
  );
};
