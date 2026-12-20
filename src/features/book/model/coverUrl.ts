const THUMBNAIL_SIZE = /\/thumb\/R\d+x\d+(?:\.q\d+)?\//;
const LARGE_SIZE = '/thumb/R420x0.q85/';

/**
 * 목록용 표지(120×174)를 펼쳤을 때의 크기(210×280, 2배 화면 420)로 바꾼다.
 * 문서에 없는 주소 규칙이라 형식이 다르면 null을 돌려주고 목록용 표지를 그대로 쓴다.
 */
export function getLargeCoverUrl(coverUrl: string): string | null {
  return THUMBNAIL_SIZE.test(coverUrl) ? coverUrl.replace(THUMBNAIL_SIZE, LARGE_SIZE) : null;
}
