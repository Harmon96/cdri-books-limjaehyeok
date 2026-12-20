import { describe, expect, it } from 'vitest';

import { createBook } from '@/test/fixtures';

import { getBookSpine } from './bookSpine';

const spineOf = (title: string, price = 30_000) => getBookSpine(createBook({ title, price }));

describe('getBookSpine', () => {
  it('괄호 속 판본 정보와 부제를 빼고 제목만 새긴다', () => {
    expect(spineOf('어린 왕자(초판본)(무선)').titleLines).toEqual(['어린 왕자']);
    expect(spineOf('데미안: 오리지널 초판본').titleLines).toEqual(['데미안']);
    expect(spineOf('(주)회사').titleLines).toEqual(['회사']);
    expect(spineOf('(무제)').titleLines).toEqual(['(무제)']);
  });

  it('두꺼운 책의 긴 제목은 단어를 지키며 두 줄로 나눈다', () => {
    expect(spineOf('해리 포터와 비밀의 방').titleLines).toEqual(['해리 포터와', '비밀의 방']);
    expect(spineOf('해리 포터와 비밀의 방', 3_000).titleLines).toHaveLength(1);

    const long = spineOf(
      '얄코의 아주 많이 친절한 웹 개발 입문서 그리고 실전 프로젝트 모음',
    ).titleLines;
    expect(long).toHaveLength(2);
    expect(long[1]).toMatch(/…$/);
  });

  it('비싼 책일수록 두껍고, 값이 비정상이어도 범위를 벗어나지 않는다', () => {
    expect(spineOf('책', 30_000).thickness).toBeGreaterThan(spineOf('책', 9_000).thickness);
    expect(spineOf('책', 0).thickness).toBeGreaterThanOrEqual(16);
    expect(spineOf('책', 9_000_000).thickness).toBeLessThanOrEqual(40);
  });

  it('제목이 짧을 때만 저자의 성을 새긴다', () => {
    const authors = ['앙투안 드 생텍쥐페리'];
    expect(getBookSpine(createBook({ title: '어린 왕자', authors })).author).toBe('생텍쥐페리');
    expect(getBookSpine(createBook({ title: '하늘과 바람과 별', authors })).author).toBeNull();
    expect(getBookSpine(createBook({ title: '어린 왕자', authors: [] })).author).toBeNull();
  });
});
