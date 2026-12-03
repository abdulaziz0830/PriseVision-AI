import type { HTMLAttributes, ReactElement } from 'react';
import './Container.scss';

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'fluid';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: ContainerSize;
}

export function Container({
  size = 'xl',
  className = '',
  children,
  ...rest
}: ContainerProps): ReactElement {
  const classes = ['nr-container', `nr-container--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
