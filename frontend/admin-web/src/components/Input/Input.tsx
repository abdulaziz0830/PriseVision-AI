import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import './Input.scss';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightAddon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightAddon,
    disabled = false,
    id,
    className = '',
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  const controlClasses = [
    'nr-field__control',
    error ? 'nr-field__control--error' : '',
    disabled ? 'nr-field__control--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={['nr-field', className].filter(Boolean).join(' ')}>
      {label ? (
        <label className="nr-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}

      <div className={controlClasses}>
        {leftIcon ? <span className="nr-field__icon">{leftIcon}</span> : null}
        <input
          ref={ref}
          id={inputId}
          className="nr-field__input"
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error || hint ? messageId : undefined}
          {...rest}
        />
        {rightAddon ? <span className="nr-field__addon">{rightAddon}</span> : null}
      </div>

      {error ? (
        <p id={messageId} className="nr-field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="nr-field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
