import { useLocation } from 'react-router';

import { BookList, BookListSkeleton, type Book } from '@/features/book';
import {
  DetailSearchPopover,
  SearchBar,
  useBookSearch,
  useSearchCondition,
} from '@/features/search';
import { WishButton } from '@/features/wishlist';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { ResultCount } from '@/shared/ui/ResultCount';

const renderWishButton = (book: Book) => <WishButton book={book} />;

export function SearchPage() {
  const { key: locationKey } = useLocation();
  const { condition, search } = useSearchCondition();
  const bookSearch = useBookSearch(condition);
  // 아직 검색하지 않은 화면은 시안대로 0건, 조회에 실패하면 건수를 비운다.
  const totalCount = condition ? bookSearch.data?.totalCount : 0;

  return (
    <>
      <title>도서 검색 | CERTICOS BOOKS</title>
      <section
        aria-labelledby="search-title"
        className="sticky top-0 z-20 -mx-1 bg-surface px-1 pt-6 pb-3 desktop:mt-14"
      >
        <h1 id="search-title" className="text-title-2 text-ink-title">
          도서 검색
        </h1>
        <div className="mt-3 flex items-center gap-3 desktop:mt-4 desktop:gap-4">
          <SearchBar
            query={condition?.mode === 'all' ? condition.query : ''}
            detailSearchKey={condition?.mode === 'detail' ? locationKey : undefined}
            onSearch={(query) => search({ mode: 'all', query })}
          />
          <DetailSearchPopover
            condition={condition?.mode === 'detail' ? condition : null}
            locationKey={locationKey}
            onSearch={search}
          />
        </div>
      </section>

      <section aria-label="도서 검색 결과" className="pt-3">
        <ResultCount label="도서 검색 결과" count={bookSearch.isLoading ? null : totalCount} />
        <div className="pt-4 desktop:pt-9">
          <SearchResult key={JSON.stringify(condition)} bookSearch={bookSearch} />
        </div>
      </section>
    </>
  );
}

function SearchResult({ bookSearch }: { bookSearch: ReturnType<typeof useBookSearch> }) {
  const { data, isLoading, isLoadingError, isRefetching, refetch } = bookSearch;

  if (isLoading) return <BookListSkeleton />;
  if (isLoadingError) {
    return (
      <ErrorState
        message="검색 결과를 불러오지 못했습니다."
        isRetrying={isRefetching}
        onRetry={() => void refetch()}
        className="pt-24"
      />
    );
  }
  if (!data || data.books.length === 0) return <EmptyState message="검색된 결과가 없습니다." />;

  return (
    <BookList
      label="도서 검색 결과"
      books={data.books}
      renderWishButton={renderWishButton}
      hasNextPage={bookSearch.hasNextPage}
      isLoadingNext={bookSearch.isFetchingNextPage}
      isNextError={bookSearch.isFetchNextPageError && !bookSearch.isFetchingNextPage}
      onLoadMore={bookSearch.fetchNextPage}
    />
  );
}
