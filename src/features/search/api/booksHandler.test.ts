import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { createKakaoBook } from '@/test/fixtures';

import { GET } from '../../../../api/books';

const TEST_API_KEY = 'test-key';

function bookSearchRequest(params: Record<string, string> = {}) {
  const url = new URL('/api/books', 'https://books.example');
  url.search = new URLSearchParams(params).toString();
  return new Request(url);
}

describe('GET /api/books', () => {
  let fetchKakao: MockInstance<typeof fetch>;

  beforeEach(() => {
    vi.stubEnv('KAKAO_REST_API_KEY', TEST_API_KEY);
    fetchKakao = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('예상하지 않은 카카오 호출'));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('REST API 키가 없으면 카카오를 호출하지 않고 오류를 반환한다', async () => {
    vi.stubEnv('KAKAO_REST_API_KEY', undefined);

    const response = await GET(bookSearchRequest({ query: '어린 왕자' }));

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ message: 'KAKAO_REST_API_KEY is not configured' });
    expect(fetchKakao).not.toHaveBeenCalled();
  });

  it.each<[Record<string, string>, string]>([
    [{}, 'query is required'],
    [{ query: '   ' }, 'query is required'],
    [{ query: '어린 왕자', target: 'author' }, 'target is invalid'],
    [{ query: '어린 왕자', page: '0' }, 'page is invalid'],
    [{ query: '어린 왕자', page: '1.5' }, 'page is invalid'],
    [{ query: '어린 왕자', page: '51' }, 'page is invalid'],
  ])('잘못된 입력 %o는 카카오 요청 전에 거른다', async (params, message) => {
    const response = await GET(bookSearchRequest(params));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message });
    expect(fetchKakao).not.toHaveBeenCalled();
  });

  it('상세 검색의 검색어, 조건, 페이지를 카카오에 전달하고 도서 응답을 반환한다', async () => {
    const payload = {
      meta: { total_count: 491, pageable_count: 491, is_end: true },
      documents: [createKakaoBook()],
    };
    fetchKakao.mockResolvedValue(Response.json(payload));
    const request = bookSearchRequest({
      query: '  어린 왕자 + 별  ',
      target: 'title',
      page: '50',
      size: '20',
    });

    const response = await GET(request);

    expect(fetchKakao).toHaveBeenCalledTimes(1);
    const [input, init] = fetchKakao.mock.calls[0]!;
    const url = new URL(String(input));
    expect(`${url.origin}${url.pathname}`).toBe('https://dapi.kakao.com/v3/search/book');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      query: '어린 왕자 + 별',
      page: '50',
      size: '10',
      target: 'title',
    });
    expect(new Headers(init?.headers).get('Authorization')).toBe(`KakaoAK ${TEST_API_KEY}`);
    expect(init?.signal).toBe(request.signal);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(payload);
    expect(response.headers.get('Cache-Control')).toBe('public, s-maxage=300');
    expect(response.headers.has('Authorization')).toBe(false);
  });

  it('전체 검색에는 첫 페이지를 요청하고 검색 조건을 보내지 않는다', async () => {
    const payload = { meta: { total_count: 0, pageable_count: 0, is_end: true }, documents: [] };
    fetchKakao.mockResolvedValue(Response.json(payload));

    const response = await GET(bookSearchRequest({ query: '없는 책' }));

    const [input] = fetchKakao.mock.calls[0]!;
    expect(Object.fromEntries(new URL(String(input)).searchParams)).toEqual({
      query: '없는 책',
      page: '1',
      size: '10',
    });
    expect(await response.json()).toEqual(payload);
  });

  it('책 소개나 표지, 저자가 비어 있어도 정상 응답을 그대로 전달한다', async () => {
    const payload = {
      meta: { total_count: 1, pageable_count: 1, is_end: true },
      documents: [
        createKakaoBook({ authors: [], contents: '', isbn: '', sale_price: -1, thumbnail: '' }),
      ],
    };
    const body = JSON.stringify(payload, null, 2);
    fetchKakao.mockResolvedValue(new Response(body, { status: 200 }));

    const response = await GET(bookSearchRequest({ query: '어린 왕자' }));

    expect(response.status).toBe(200);
    expect(await response.text()).toBe(body);
    expect(response.headers.get('Cache-Control')).toBe('public, s-maxage=300');
  });

  it.each([429, 503])('카카오의 HTTP %i 오류를 그대로 반환하고 캐시하지 않는다', async (status) => {
    const payload = { message: '검색 요청 실패' };
    fetchKakao.mockResolvedValue(Response.json(payload, { status }));

    const response = await GET(bookSearchRequest({ query: '어린 왕자' }));

    expect(response.status).toBe(status);
    expect(await response.json()).toEqual(payload);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('카카오에 연결이 실패하면 캐시하지 않는 502 JSON을 반환한다', async () => {
    fetchKakao.mockRejectedValue(new TypeError('fetch failed'));

    const response = await GET(bookSearchRequest({ query: '어린 왕자' }));

    expect(response.status).toBe(502);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ message: expect.any(String) });
  });

  it.each([
    ['JSON 파싱 실패', () => new Response('카카오 점검 안내', { status: 200 })],
    ['도서 배열 누락', () => Response.json({ meta: { total_count: 0, is_end: true } })],
    [
      '잘못된 개별 도서',
      () =>
        Response.json({
          meta: { total_count: 1, is_end: true },
          documents: [{ ...createKakaoBook(), isbn: null }],
        }),
    ],
  ])('카카오가 HTTP 200으로 보내도 %s 응답은 캐시하지 않는다', async (_, createResponse) => {
    fetchKakao.mockResolvedValue(createResponse());

    const response = await GET(bookSearchRequest({ query: '어린 왕자' }));

    expect(response.status).toBe(502);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ message: expect.any(String) });
  });

  it('요청이 취소되면 카카오 호출에도 취소를 전달한다', async () => {
    const controller = new AbortController();
    const request = new Request(bookSearchRequest({ query: '어린 왕자' }), {
      signal: controller.signal,
    });
    fetchKakao.mockImplementation(async (_, init) => {
      init?.signal?.throwIfAborted();
      throw new Error('예상한 취소가 전달되지 않았습니다.');
    });

    controller.abort();

    await expect(GET(request)).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetchKakao).toHaveBeenCalledTimes(1);
  });
});
