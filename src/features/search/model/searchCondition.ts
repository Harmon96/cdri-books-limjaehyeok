export const SEARCH_TARGETS = [
  { value: 'title', label: '제목' },
  { value: 'person', label: '저자명' },
  { value: 'publisher', label: '출판사' },
] as const;

export type SearchTarget = (typeof SEARCH_TARGETS)[number]['value'];

/** 전체 검색과 상세 검색은 동시에 존재할 수 없다. */
export type SearchCondition =
  { mode: 'all'; query: string } | { mode: 'detail'; target: SearchTarget; query: string };

function isSearchTarget(value: string | null): value is SearchTarget {
  return SEARCH_TARGETS.some((target) => target.value === value);
}

/** URL을 검색 조건으로 읽는다. 검색어가 없으면 아직 검색하지 않은 상태다. */
export function parseSearchCondition(params: URLSearchParams): SearchCondition | null {
  const query = params.get('q')?.trim();
  if (!query) return null;

  const target = params.get('target');
  return isSearchTarget(target) ? { mode: 'detail', target, query } : { mode: 'all', query };
}

export function toSearchParams(condition: SearchCondition): URLSearchParams {
  const params = new URLSearchParams({ q: condition.query });
  if (condition.mode === 'detail') params.set('target', condition.target);
  return params;
}
