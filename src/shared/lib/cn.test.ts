import { describe, expect, it } from 'vitest';

import { cn } from './cn';

describe('cn', () => {
  it('글자 크기 토큰과 색 토큰을 함께 유지한다', () => {
    expect(cn('text-caption', 'text-action')).toBe('text-caption text-action');
  });

  it('같은 종류의 토큰은 뒤의 값이 이긴다', () => {
    expect(cn('rounded-control text-caption', 'rounded-full text-body-2')).toBe(
      'rounded-full text-body-2',
    );
  });
});
