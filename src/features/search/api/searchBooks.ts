import type { Book } from '@/features/book';

import type { SearchCondition } from '../model/searchCondition';
import type { KakaoBookSearchResponse } from './kakaoBook.types';
import { toBook } from './toBook';

export const PAGE_SIZE = 10;
/** Kakao가 허용하는 마지막 페이지 */
export const MAX_PAGE = 50;

export interface BookSearchPage {
  books: Book[];
  totalCount: number;
  isEnd: boolean;
}

export class BookSearchError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`책 검색 요청이 실패했습니다. (${status})`);
    this.name = 'BookSearchError';
    this.status = status;
  }
}

export async function searchBooks(
  condition: SearchCondition,
  page: number,
  signal: AbortSignal,
): Promise<BookSearchPage> {
  const params = new URLSearchParams({
    query: condition.query,
    page: String(page),
    size: String(PAGE_SIZE),
  });
  if (condition.mode === 'detail') params.set('target', condition.target);

  const response = await fetch(`/api/books?${params}`, { signal });
  if (!response.ok) throw new BookSearchError(response.status);

  const { meta, documents }: KakaoBookSearchResponse = await response.json();
  return {
    books: documents.map(toBook),
    totalCount: meta.total_count,
    isEnd: meta.is_end,
  };
}
