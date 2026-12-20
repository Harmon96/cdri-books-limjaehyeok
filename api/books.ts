const KAKAO_BOOK_URL = 'https://dapi.kakao.com/v3/search/book';
const PAGE_SIZE = '10';
const MAX_PAGE = 50;
const TARGETS = new Set(['title', 'person', 'publisher']);

function jsonError(status: number, message: string) {
  return Response.json({ message }, { status });
}

/** 공개 주소가 범용 Kakao 프록시로 쓰이지 않도록 이 앱이 쓰는 파라미터만 전달한다. */
export async function GET(request: Request): Promise<Response> {
  const apiKey = process.env.KAKAO_REST_API_KEY;
  if (!apiKey) return jsonError(500, 'KAKAO_REST_API_KEY is not configured');

  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query')?.trim();
  const target = searchParams.get('target');
  const page = Number(searchParams.get('page') ?? '1');

  if (!query) return jsonError(400, 'query is required');
  if (target && !TARGETS.has(target)) return jsonError(400, 'target is invalid');
  if (!Number.isInteger(page) || page < 1 || page > MAX_PAGE) {
    return jsonError(400, 'page is invalid');
  }

  const params = new URLSearchParams({ query, page: String(page), size: PAGE_SIZE });
  if (target) params.set('target', target);

  const kakaoResponse = await fetch(`${KAKAO_BOOK_URL}?${params}`, {
    headers: { Authorization: `KakaoAK ${apiKey}` },
    signal: request.signal,
  });

  return new Response(kakaoResponse.body, {
    status: kakaoResponse.status,
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
      'Cache-Control': kakaoResponse.ok ? 'public, s-maxage=300' : 'no-store',
    },
  });
}
