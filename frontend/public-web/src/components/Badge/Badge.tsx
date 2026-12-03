import type { HTMLAttributes, ReactElement } from 'react';
import type { SemanticVariant } from '@/types/common';
import './Badge.scss';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: SemanticVariant;
  size?: 'sm' | 'md';
  showDot?: boolean;
}

export function Badge({
  variant = 'neutral',
  size = 'sm',
  showDot = false,
  className = '',
  children,
  ...rest
}: BadgeProps): ReactElement {
  const classes = ['nr-badge', `nr-badge--${variant}`, `nr-badge--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...rest}>
      {showDot ? <span className="nr-badge__dot" aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  );
}
