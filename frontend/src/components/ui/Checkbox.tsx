import React, { useId } from 'react';
import { cn } from '../../utils/cn';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, disabled, id, className, ...rest }, ref) => {
    const generatedId = useId();
    const checkboxId = id ?? generatedId;

    return (
      <label
        htmlFor={checkboxId}
        className={cn('tc-check-label', disabled && 'tc-check-label--disabled', className)}
      >
        <input
          ref={ref}
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          className="tc-check-input"
          {...rest}
        />
        <span>
          <span>{label}</span>
          {description && (
            <span className="tc-field__hint" style={{ display: 'block' }}>
              {description}
            </span>
          )}
        </span>
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';
