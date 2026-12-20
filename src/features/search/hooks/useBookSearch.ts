import { skipToken, useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';

import type { Book } from '@/features/book';

import { bookSearchKeys } from '../api/queryKeys';
import { BookSearchError, MAX_PAGE, searchBooks, type BookSearchPage } from '../api/searchBooks';
import type { SearchCondition } from '../model/searchCondition';

const MAX_RETRY = 2;

interface BookSearchResult {
  books: Book[];
  totalCount: number;
}

/** 페이지 경계에서 같은 책이 다시 올 수 있어 한 번만 남긴다. */
function mergePages({ pages }: InfiniteData<BookSearchPage>): BookSearchResult {
  const booksById = new Map<string, Book>();
  for (const book of pages.flatMap((page) => page.books)) {
    if (!booksById.has(book.id)) booksById.set(book.id, book);
  }
  return { books: [...booksById.values()], totalCount: pages[0]?.totalCount ?? 0 };
}

/** 키 오류나 잘못된 요청은 다시 보내도 같으므로 네트워크와 서버 오류만 재시도한다. */
function shouldRetry(failureCount: number, error: Error) {
  const isClientError = error instanceof BookSearchError && error.status < 500;
  return !isClientError && failureCount < MAX_RETRY;
}

export function useBookSearch(condition: SearchCondition | null) {
  return useInfiniteQuery({
    queryKey: bookSearchKeys.list(condition),
    queryFn: condition
      ? ({ pageParam, signal }) => searchBooks(condition, pageParam, signal)
      : skipToken,
    initialPageParam: 1,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.isEnd || lastPageParam >= MAX_PAGE ? undefined : lastPageParam + 1,
    select: mergePages,
    retry: shouldRetry,
    // 기본값은 오프라인에서 요청을 멈춰 둔다. 바로 실패시켜 오류 화면을 보여 준다.
    networkMode: 'always',
    staleTime: 5 * 60 * 1000,
  });
}
