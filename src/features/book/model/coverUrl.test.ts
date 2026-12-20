import { describe, expect, it } from 'vitest';

import { getLargeCoverUrl } from './coverUrl';

describe('getLargeCoverUrl', () => {
  it('Kakao 썸네일 주소의 크기만 바꾼다', () => {
    expect(
      getLargeCoverUrl('https://search1.kakaocdn.net/thumb/R120x174.q85/?fname=http%3A%2F%2Fa'),
    ).toBe('https://search1.kakaocdn.net/thumb/R420x0.q85/?fname=http%3A%2F%2Fa');
  });

  it('모르는 형식이면 null을 돌려준다', () => {
    expect(getLargeCoverUrl('https://example.com/cover.jpg')).toBeNull();
  });
});
