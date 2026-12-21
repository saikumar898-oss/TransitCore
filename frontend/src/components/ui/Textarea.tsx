import React, { useId } from 'react';
import { cn } from '../../utils/cn';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, required, id, className, ...rest }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

    return (
      <div className="tc-field">
        {label && (
          <label htmlFor={textareaId} className="tc-field__label">
            {label}
            {required && <span className="tc-field__required" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          className={cn('tc-textarea', Boolean(error) && 'tc-textarea--error', className)}
          {...rest}
        />
        {error ? (
          <span className="tc-field__error" role="alert">
            {error}
          </span>
        ) : (
          hint && <span className="tc-field__hint">{hint}</span>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
