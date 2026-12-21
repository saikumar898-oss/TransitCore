import React, { useId } from 'react';
import { cn } from '../../utils/cn';

export interface RadioButtonProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
}

export const RadioButton = React.forwardRef<HTMLInputElement, RadioButtonProps>(
  ({ label, description, disabled, id, className, ...rest }, ref) => {
    const generatedId = useId();
    const radioId = id ?? generatedId;

    return (
      <label
        htmlFor={radioId}
        className={cn('tc-check-label', disabled && 'tc-check-label--disabled', className)}
      >
        <input
          ref={ref}
          id={radioId}
          type="radio"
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

RadioButton.displayName = 'RadioButton';
