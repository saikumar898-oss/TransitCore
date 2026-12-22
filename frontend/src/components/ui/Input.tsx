import React, { useId } from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  floatLabel?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, leftIcon, floatLabel = false, required, id, className, placeholder, ...rest }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className="tc-field">
        {label && (
          <label htmlFor={inputId} className="tc-field__label">
            {label}
            {required && <span className="tc-field__required" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="tc-input-wrap">
          {leftIcon && <span className="tc-input-icon">{leftIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={cn(
              'tc-input',
              Boolean(leftIcon) && 'tc-input--with-icon',
              Boolean(error) && 'tc-input--error',
              className
            )}
            {...rest}
          />
        </div>
        {error ? (
          <span id={errorId} className="tc-field__error" role="alert">
            {error}
          </span>
        ) : (
          hint && (
            <span id={hintId} className="tc-field__hint">
              {hint}
            </span>
          )
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
