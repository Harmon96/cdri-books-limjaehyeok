/** 표지가 없을 때 쓰는 그림. CDRI 심볼의 굵은 C를 책 표지로 옮겼다. */
export function CoverPlaceholder() {
  return (
    <svg
      viewBox="0 0 48 68"
      preserveAspectRatio="xMidYMid slice"
      className="size-full bg-surface-muted"
      aria-hidden
    >
      <path d="M4.500 0v68" className="stroke-line" strokeWidth="1" />
      <path
        d="M34 24.500h-6.500a9.500 9.500 0 0 0 0 19H34"
        className="stroke-icon-muted"
        strokeWidth="5.500"
        fill="none"
      />
    </svg>
  );
}
