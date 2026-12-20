import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const strokeProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export function SearchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 30 30" strokeWidth={2.2} {...strokeProps} {...props}>
      <circle cx="14" cy="14" r="8.4" />
      <path d="m20.2 20.2 4.3 4.3" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={1.6} {...strokeProps} {...props}>
      <path d="m5.5 5.5 13 13m0-13-13 13" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" strokeWidth={1.8} {...strokeProps} {...props}>
      <path d="m2 5 6 6 6-6" />
    </svg>
  );
}

export function HeartIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      strokeWidth={2}
      {...strokeProps}
      fill={filled ? 'currentColor' : 'none'}
      {...props}
    >
      <path d="M12 20.6 3.8 12.5a5.1 5.1 0 0 1 0-7.2 5.1 5.1 0 0 1 7.2 0l1 1 1-1a5.1 5.1 0 0 1 7.2 7.2Z" />
    </svg>
  );
}
