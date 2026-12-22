import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { AnimatedButton } from '../visuals/AnimatedButton';
import type { ButtonVariant, ComponentSize } from '../../types/ui';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ComponentSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      children,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <AnimatedButton
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          'tc-btn',
          `tc-btn--${variant}`,
          `tc-btn--${size}`,
          fullWidth && 'tc-btn--full',
          className
        )}
        {...rest}
      >
        {isLoading ? (
          <Loader2 size={16} className="tc-spin" aria-hidden="true" />
        ) : (
          leftIcon && <span aria-hidden="true" style={{ display: 'inline-flex' }}>{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && (
          <span aria-hidden="true" style={{ display: 'inline-flex' }}>
            {rightIcon}
          </span>
        )}
      </AnimatedButton>
    );
  }
);

Button.displayName = 'Button';
