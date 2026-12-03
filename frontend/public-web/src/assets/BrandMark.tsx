import type { ReactElement } from 'react';

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 32 }: BrandMarkProps): ReactElement {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true"><g strokeWidth="4" strokeLinecap="round"><path d="M20 4a16 16 0 1 0 16 16" stroke="#147756"/><path d="M20 11a9 9 0 1 0 9 9" stroke="#658ab7"/><path d="M20 20L32 8" stroke="#b88744"/></g><circle cx="20" cy="20" r="3" fill="#105a43"/></svg>
  );
}
