import type { SVGProps } from 'react';

/** Figma NoData의 책 그림 */
export function BookIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden {...props}>
      <circle cx="40" cy="40" r="40" fill="#71C7CD" />
      <path d="M22.5 18.5h6.8L25 50c-3.800.4-5.500 2.600-5.700 5.500Z" fill="#2B4A5E" />
      <path d="M29.300 18.500H54a2 2 0 0 1 2 1.700L60.500 50H25Z" fill="#FFCE33" />
      <path d="M25 50h37.500v11.500H24.800a5.750 5.750 0 0 1 0-11.500Z" fill="#fff" />
      <path
        d="M62.500 61.500H24.800c-3.500 0-5.500-2.500-5.500-5.900"
        stroke="#2B4A5E"
        strokeWidth="1.600"
        strokeLinecap="round"
      />
    </svg>
  );
}
