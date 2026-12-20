import { describe, expect, it } from 'vitest';

import { createKakaoBook } from '@/test/fixtures';

import { toBook } from './toBook';

describe('toBook', () => {
  it.each([
    ['정가보다 싸면 할인가', 16000, 14400, 14400],
    ['-1이면 할인가 없음', 16000, -1, null],
    ['0이면 할인가 없음', 16000, 0, null],
    ['정가와 같으면 할인가 없음', 16000, 16000, null],
  ])('%s', (_, price, sale_price, expected) => {
    expect(toBook(createKakaoBook({ price, sale_price })).discountPrice).toBe(expected);
  });

  it.each([
    ['ISBN13을 먼저 쓴다', '8996991341 9788996991342', '9788996991342'],
    ['ISBN10만 있으면 그대로 쓴다', '8996991341', '8996991341'],
    ['앞이 비어 있어도 읽는다', ' 9788996991342', '9788996991342'],
    ['ISBN이 없으면 상세 주소를 쓴다', '', 'https://example.com/book'],
  ])('%s', (_, isbn, expected) => {
    expect(toBook(createKakaoBook({ isbn, url: 'https://example.com/book' })).id).toBe(expected);
  });

  it('표지 주소가 비어 있으면 null이다', () => {
    expect(toBook(createKakaoBook({ thumbnail: '' })).coverUrl).toBeNull();
  });
});
