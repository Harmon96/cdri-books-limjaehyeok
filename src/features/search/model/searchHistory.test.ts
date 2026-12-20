import { describe, expect, it } from 'vitest';

import { addSearchHistory, removeSearchHistory } from './searchHistory';

describe('searchHistory', () => {
  it('아홉 번째 검색어를 저장하면 가장 오래된 것을 지운다', () => {
    const history = ['8', '7', '6', '5', '4', '3', '2', '1'];
    expect(addSearchHistory(history, '9')).toEqual(['9', '8', '7', '6', '5', '4', '3', '2']);
  });

  it('이미 있는 검색어는 중복 없이 맨 앞으로 옮긴다', () => {
    expect(addSearchHistory(['나', '가'], '가')).toEqual(['가', '나']);
  });

  it('고른 검색어만 지운다', () => {
    expect(removeSearchHistory(['나', '가'], '나')).toEqual(['가']);
  });
});
