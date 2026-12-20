import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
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
const detailInput = () => screen.getByRole('textbox', { name: '상세 검색어' });
const bookTitles = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
const recentSearches = () => screen.getByRole('list', { name: '최근 검색어' });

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
    expect(within(recentSearches()).getByText('하루키')).toBeVisible();
  });

  it('공백만 입력하면 전체 검색과 상세 검색 모두 요청하지 않는다', async () => {
    const { router, user } = renderApp();

    await user.type(searchInput(), '   {Enter}');
    await user.click(screen.getByRole('button', { name: '상세검색' }));
    await user.type(screen.getByRole('textbox', { name: '상세 검색어' }), '   ');
    await user.click(screen.getByRole('button', { name: '검색하기' }));

    expect(fetch).not.toHaveBeenCalled();
    expect(router.state.location.search).toBe('');
    expect(screen.getByRole('dialog', { name: '상세 검색' })).toBeVisible();
  });

  it('최근 검색어를 키보드로 다시 검색하고 목록에서 삭제한다', async () => {
    const { user } = renderApp();
    await user.type(searchInput(), '하루키{Enter}');
    await screen.findByText('하루키 결과');
    await user.clear(searchInput());
    await user.type(searchInput(), '민음사{Enter}');
    await screen.findByText('민음사 결과');

    await user.click(searchInput());
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(within(recentSearches()).getByRole('button', { name: '하루키' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(await screen.findByText('하루키 결과')).toBeVisible();

    await user.click(searchInput());
    const history = within(recentSearches());
    await user.click(history.getByRole('button', { name: '최근 검색어 하루키 삭제' }));
    expect(history.queryByRole('button', { name: '하루키' })).not.toBeInTheDocument();
    expect(history.getByRole('button', { name: '민음사' })).toBeVisible();
    expect(searchInput()).toHaveFocus();
  });

  it('한글 조합을 끝내는 Enter로는 검색하지 않는다', async () => {
    const { user } = renderApp();
    await user.type(searchInput(), '하루키');

    const isNotPrevented = fireEvent.keyDown(searchInput(), { key: 'Enter', isComposing: true });

    expect(isNotPrevented).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    { isComposing: true, keyCode: 13 },
    { isComposing: false, keyCode: 229 },
  ])('상세 검색에서도 한글 조합 Enter를 막는다 ($keyCode)', async (event) => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: '상세검색' }));
    await user.type(detailInput(), '하루키');

    expect(fireEvent.keyDown(detailInput(), { key: 'Enter', ...event })).toBe(false);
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

  it.each([
    ['검색 전', '/'],
    ['같은 상세 조건', '/?q=민음사&target=title'],
  ])('상세 검색을 실행하면 전체 검색에서 작성 중인 입력을 비운다 (%s)', async (_, path) => {
    const { user } = renderApp(path);
    await user.type(searchInput(), '임시 전체 검색어');
    await user.click(screen.getByRole('button', { name: '상세검색' }));
    await user.click(screen.getByRole('button', { name: '상세 검색 닫기' }));
    expect(searchInput()).toHaveValue('임시 전체 검색어');

    await user.click(screen.getByRole('button', { name: '상세검색' }));
    await user.clear(detailInput());
    await user.type(detailInput(), '민음사{Enter}');

    expect(await screen.findByText('민음사 결과')).toBeVisible();
    expect(searchInput()).toHaveValue('');
  });

  it('선택한 상세 필터로 조회하고 뒤로 가면 조건을 다시 채운다', async () => {
    const { router, user } = renderApp();

    await user.click(screen.getByRole('button', { name: '상세검색' }));
    await user.click(screen.getByRole('combobox', { name: '검색 조건' }));
    await user.click(screen.getByRole('option', { name: '출판사' }));
    await user.type(screen.getByRole('textbox', { name: '상세 검색어' }), '민음사{Enter}');

    expect(await screen.findByText('민음사 결과')).toBeVisible();
    const [request] = vi.mocked(fetch).mock.lastCall ?? [];
    const params = new URL(String(request), 'http://localhost').searchParams;
    expect(params.get('target')).toBe('publisher');
    expect(params.get('query')).toBe('민음사');

    await user.type(searchInput(), '하루키{Enter}');
    await screen.findByText('하루키 결과');
    await act(() => router.navigate(-1));

    expect(await screen.findByText('민음사 결과')).toBeVisible();
    expect(searchInput()).toHaveValue('');
    await user.click(screen.getByRole('button', { name: '상세검색' }));
    expect(screen.getByRole('combobox', { name: '검색 조건' })).toHaveTextContent('출판사');
    expect(screen.getByRole('textbox', { name: '상세 검색어' })).toHaveValue('민음사');
  });

  it('상세 검색창이 열린 채로 뒤로 가거나 앞으로 가면 해당 검색 조건을 표시한다', async () => {
    const { router, user } = renderApp('/?q=민음사&target=publisher');
    await screen.findByText('민음사 결과');

    let finishSearch!: (response: Response) => void;
    const pendingSearch = new Promise<Response>((resolve) => {
      finishSearch = resolve;
    });
    vi.mocked(fetch).mockReturnValueOnce(pendingSearch);
    await user.type(searchInput(), '하루키{Enter}');
    await user.click(screen.getByRole('button', { name: '상세검색' }));
    await user.type(detailInput(), '임시 상세 검색어');

    await act(async () => {
      finishSearch(Response.json(createKakaoResponse([createKakaoBook({ title: '하루키 결과' })])));
    });
    expect(await screen.findByText('하루키 결과')).toBeVisible();
    expect(detailInput()).toHaveValue('임시 상세 검색어');

    await act(() => router.navigate(-1));
    expect(detailInput()).toHaveValue('민음사');
    expect(screen.getByRole('combobox', { name: '검색 조건' })).toHaveTextContent('출판사');

    await act(() => router.navigate(1));
    expect(detailInput()).toHaveValue('');
    expect(screen.getByRole('combobox', { name: '검색 조건' })).toHaveTextContent('제목');
  });

  it('검색 결과가 0건이면 오류 없이 빈 목록을 보여 준다', async () => {
    const fetchMock = mockBooksApi(() => createKakaoResponse([]));
    renderApp('/?q=하루키');

    expect(await screen.findByText('검색된 결과가 없습니다.')).toBeVisible();
    const results = screen.getByRole('region', { name: '도서 검색 결과' });
    expect(within(results).getByRole('status')).toHaveTextContent('0건');
    expect(screen.queryByRole('button', { name: '다시 시도' })).not.toBeInTheDocument();
    reachListEnd();
    expect(fetchMock).toHaveBeenCalledTimes(1);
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
    reachListEnd();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
