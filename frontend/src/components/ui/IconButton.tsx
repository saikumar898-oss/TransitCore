import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { ButtonVariant, ComponentSize } from '../../types/ui';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  label: string;
  variant?: ButtonVariant;
  size?: ComponentSize;
  isLoading?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      label,
      variant = 'ghost',
      size = 'md',
      isLoading = false,
      disabled,
      className,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={label}
        disabled={disabled || isLoading}
        className={cn(
          'tc-icon-btn',
          `tc-btn--${variant}`,
          `tc-icon-btn--${size}`,
          className
        )}
        {...rest}
      >
        {isLoading ? <Loader2 size={16} className="tc-spin" aria-hidden="true" /> : icon}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';
