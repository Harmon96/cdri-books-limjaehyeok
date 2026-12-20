import { describe, expect, it } from 'vitest';

import { parseSearchCondition, toSearchParams, type SearchCondition } from './searchCondition';

describe('searchCondition', () => {
  it.each<SearchCondition>([
    { mode: 'all', query: '무라카미 하루키' },
    { mode: 'detail', target: 'publisher', query: '문학동네' },
  ])('URL로 바꿨다가 되돌려도 같다: $mode', (condition) => {
    expect(parseSearchCondition(toSearchParams(condition))).toEqual(condition);
  });

  it('검색어가 비어 있으면 조건이 없다', () => {
    expect(parseSearchCondition(new URLSearchParams('q=%20%20&target=title'))).toBeNull();
  });

  it('모르는 검색 대상은 전체 검색으로 읽는다', () => {
    expect(parseSearchCondition(new URLSearchParams('q=책&target=isbn'))).toEqual({
      mode: 'all',
      query: '책',
    });
  });
});
