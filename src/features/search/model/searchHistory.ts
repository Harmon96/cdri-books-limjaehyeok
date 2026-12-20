export const MAX_SEARCH_HISTORY = 8;

/** 최근 검색어를 앞에 둔다. 같은 검색어는 앞으로 옮기고, 넘치면 오래된 것부터 지운다. */
export function addSearchHistory(history: string[], query: string): string[] {
  return [query, ...history.filter((item) => item !== query)].slice(0, MAX_SEARCH_HISTORY);
}

export function removeSearchHistory(history: string[], query: string): string[] {
  return history.filter((item) => item !== query);
}
