const KAKAO_BOOK_URL = 'https://dapi.kakao.com/v3/search/book';
const PAGE_SIZE = '10';
const MAX_PAGE = 50;
const TARGETS = new Set(['title', 'person', 'publisher']);

function jsonError(status: number, message: string) {
  return Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBookDocument(value: unknown) {
  if (!isRecord(value)) return false;
  const { title, contents, url, isbn, authors, price, sale_price, thumbnail } = value;
  return (
    typeof title === 'string' &&
    typeof contents === 'string' &&
    typeof url === 'string' &&
    typeof isbn === 'string' &&
    Array.isArray(authors) &&
    authors.every((author: unknown) => typeof author === 'string') &&
    Number.isInteger(price) &&
    Number.isInteger(sale_price) &&
    typeof thumbnail === 'string'
  );
}

function isBookSearchResponse(value: unknown) {
  if (!isRecord(value) || !isRecord(value.meta)) return false;
  const { meta, documents } = value;
  return (
    Number.isInteger(meta.total_count) &&
    typeof meta.is_end === 'boolean' &&
    Array.isArray(documents) &&
    documents.every(isBookDocument)
  );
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

  try {
    const kakaoResponse = await fetch(`${KAKAO_BOOK_URL}?${params}`, {
      headers: { Authorization: `KakaoAK ${apiKey}` },
      signal: request.signal,
    });

    let body: BodyInit | null = kakaoResponse.body;
    if (kakaoResponse.ok) {
      const text = await kakaoResponse.text();
      const payload: unknown = JSON.parse(text);
      if (!isBookSearchResponse(payload)) {
        return jsonError(502, 'Kakao returned an invalid book search response');
      }
      body = text;
    }

    return new Response(body, {
      status: kakaoResponse.status,
      headers: {
        'Content-Type': 'application/json;charset=UTF-8',
        'Cache-Control': kakaoResponse.ok ? 'public, s-maxage=300' : 'no-store',
      },
    });
  } catch (error) {
    if (request.signal.aborted) throw error;
    return jsonError(502, 'Kakao book search is unavailable');
  }
}
