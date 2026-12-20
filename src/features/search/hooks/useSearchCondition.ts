import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import {
  parseSearchCondition,
  toSearchParams,
  type SearchCondition,
} from '../model/searchCondition';

/**
 * 검색 조건의 주인은 URL이다.
 * 새로고침·뒤로 가기·공유가 되고, 한쪽 검색을 실행하면 다른 쪽 조건은 저절로 사라진다.
 */
export function useSearchCondition() {
  const [searchParams, setSearchParams] = useSearchParams();
  const condition = useMemo(() => parseSearchCondition(searchParams), [searchParams]);

  const search = (next: SearchCondition) => setSearchParams(toSearchParams(next));

  return { condition, search };
}
