import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { ComponentSize } from '@/types/common';
import './Button.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ComponentSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    leftIcon,
    rightIcon,
    isLoading = false,
    disabled = false,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const classes = [
    'nr-btn',
    `nr-btn--${variant}`,
    `nr-btn--${size}`,
    fullWidth ? 'nr-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {leftIcon ? <span className="nr-btn__icon">{leftIcon}</span> : null}
      <span>{isLoading ? 'Loading...' : children}</span>
      {rightIcon ? <span className="nr-btn__icon">{rightIcon}</span> : null}
    </button>
  );
});
