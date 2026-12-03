import type { ReactElement } from 'react';

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 32 }: BrandMarkProps): ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#024323" />
      <circle cx="16" cy="16" r="9.5" stroke="#B3C5BB" strokeWidth="1.75" />
      <circle cx="16" cy="16" r="4.5" stroke="#0DA85D" strokeWidth="1.75" />
      <path
        d="M16 16L22.5 9.5"
        stroke="#43C40F"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="9.5" r="2" fill="#43C40F" />
    </svg>
  );
}
