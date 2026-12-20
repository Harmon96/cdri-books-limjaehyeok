import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { KakaoBookSearchResponse } from '@/features/search/api/kakaoBook.types';
import { createKakaoBook, createKakaoResponse } from '@/test/fixtures';
import { reachListEnd, renderApp } from '@/test/renderApp';

type Handler = (params: URLSearchParams) => KakaoBookSearchResponse | number;

/** 숫자를 돌려주면 그 상태 코드로 실패한다. */
function mockBooksApi(handler: Handler) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const result = handler(new URL(String(input), 'http://localhost').searchParams);
    return typeof result === 'number'
      ? new Response(null, { status: result })
      : Response.json(result);
  });
}

const searchInput = () => screen.getByRole('searchbox', { name: '도서 검색어' });
const bookTitles = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);

describe('도서 검색', () => {
  beforeEach(() => {
    mockBooksApi((params) =>
      createKakaoResponse([createKakaoBook({ title: `${params.get('query')} 결과` })]),
    );
  });

  it('검색하기 전에는 요청하지 않는다', () => {
    renderApp();

    expect(screen.getByText('검색된 결과가 없습니다.')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('Enter로 검색하고 검색 기록을 남긴다', async () => {
    const { router, user } = renderApp();

    await user.type(searchInput(), ' 하루키 {Enter}');

    expect(await screen.findByText('하루키 결과')).toBeInTheDocument();
    expect(router.state.location.search).toBe(`?q=${encodeURIComponent('하루키')}`);

    await user.click(searchInput());
    expect(
      within(screen.getByRole('list', { name: '최근 검색어' })).getByText('하루키'),
    ).toBeVisible();
  });

  it('한글 조합을 끝내는 Enter로는 검색하지 않는다', async () => {
    const { user } = renderApp();
    await user.type(searchInput(), '하루키');

    const isNotPrevented = fireEvent.keyDown(searchInput(), { key: 'Enter', isComposing: true });

    expect(isNotPrevented).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('상세 검색을 실행하면 전체 검색어가 비워지고, 반대도 같다', async () => {
    const { router, user } = renderApp('/?q=하루키');
    expect(searchInput()).toHaveValue('하루키');

    await user.click(screen.getByRole('button', { name: '상세검색' }));
    await user.type(screen.getByRole('textbox', { name: '상세 검색어' }), '민음사{Enter}');

    expect(await screen.findByText('민음사 결과')).toBeInTheDocument();
    expect(new URLSearchParams(router.state.location.search).get('target')).toBe('title');
    expect(searchInput()).toHaveValue('');

    await user.type(searchInput(), '숲{Enter}');
    expect(await screen.findByText('숲 결과')).toBeInTheDocument();
    expect(new URLSearchParams(router.state.location.search).has('target')).toBe(false);

    await user.click(screen.getByRole('button', { name: '상세검색' }));
    expect(screen.getByRole('textbox', { name: '상세 검색어' })).toHaveValue('');
  });

  it('조회에 실패하면 결과 없음과 다른 화면을 보여 주고 다시 시도할 수 있다', async () => {
    let isBroken = true;
    mockBooksApi(() => (isBroken ? 401 : createKakaoResponse([createKakaoBook()])));
    const { user } = renderApp('/?q=하루키');

    expect(await screen.findByText('검색 결과를 불러오지 못했습니다.')).toBeInTheDocument();
    expect(screen.queryByText('검색된 결과가 없습니다.')).not.toBeInTheDocument();

    isBroken = false;
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText('노르웨이의 숲')).toBeInTheDocument();
  });

  it('다음 페이지가 실패해도 이미 받은 목록은 남기고, 저절로 반복 요청하지 않는다', async () => {
    let isBroken = true;
    const fetchMock = mockBooksApi((params) => {
      if (params.get('page') === '1') {
        return createKakaoResponse([createKakaoBook({ title: '첫 책', isbn: '1' })], {
          is_end: false,
        });
      }
      return isBroken
        ? 400
        : createKakaoResponse([
            createKakaoBook({ title: '첫 책', isbn: '1' }),
            createKakaoBook({ title: '둘째 책', isbn: '2' }),
          ]);
    });
    const { user } = renderApp('/?q=하루키');
    await screen.findByText('첫 책');

    reachListEnd();
    expect(await screen.findByText('다음 결과를 불러오지 못했습니다.')).toBeInTheDocument();
    expect(bookTitles()).toEqual(['첫 책']);
    reachListEnd();
    expect(fetchMock).toHaveBeenCalledTimes(2);

    isBroken = false;
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    // 페이지 경계에서 겹친 책은 한 번만 보인다.
    await waitFor(() => expect(bookTitles()).toEqual(['첫 책', '둘째 책']));
  });
});
