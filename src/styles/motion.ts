/** tokens.css의 시간·곡선과 같은 값. Motion은 초 단위를 쓴다. */
export const motionTransition = {
  base: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
  collapse: { duration: 0.28, ease: [0.32, 0.72, 0, 1] },
} as const;
