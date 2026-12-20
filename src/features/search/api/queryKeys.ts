import type { SearchCondition } from '../model/searchCondition';

export const bookSearchKeys = {
  list: (condition: SearchCondition | null) => ['books', 'search', condition] as const,
};
