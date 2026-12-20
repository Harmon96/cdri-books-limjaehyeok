import { useCallback, useMemo, useRef, useState } from 'react';

import { BookList, type Book } from '@/features/book';
import { useWishlist, WishButton } from '@/features/wishlist';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ResultCount } from '@/shared/ui/ResultCount';

const PAGE_SIZE = 10;

export function WishlistPage() {
  const { data: items = [] } = useWishlist();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const books = useMemo(
    () => items.slice(0, visibleCount).map((item) => item.book),
    [items, visibleCount],
  );
  const handleLoadMore = useCallback(() => setVisibleCount((count) => count + PAGE_SIZE), []);
  const focusTitle = useCallback(() => titleRef.current?.focus({ preventScroll: true }), []);
  const renderWishButton = useCallback(
    (book: Book) => <WishButton book={book} restoreUndoFocus={focusTitle} />,
    [focusTitle],
  );

  // 찜을 해제한 행이 사라지면 포커스도 함께 사라진다. 읽던 자리를 잃지 않게 제목으로 옮긴다.
  const handleRemoved = useCallback(() => {
    if (document.activeElement === document.body) focusTitle();
  }, [focusTitle]);

  return (
    <section aria-labelledby="wishlist-title" className="pt-6 desktop:pt-20">
      <title>내가 찜한 책 | CERTICOS BOOKS</title>
      <h1
        ref={titleRef}
        id="wishlist-title"
        tabIndex={-1}
        className="text-title-2 text-ink-title outline-hidden"
      >
        내가 찜한 책
      </h1>
      <div className="pt-2">
        <ResultCount label="찜한 책" count={items.length} />
      </div>
      <div className="pt-4 desktop:pt-9">
        <BookList
          label="내가 찜한 책"
          books={books}
          renderWishButton={renderWishButton}
          hasNextPage={visibleCount < items.length}
          onLoadMore={handleLoadMore}
          animateChanges
          onRemoved={handleRemoved}
        />
        {items.length === 0 && <EmptyState message="찜한 책이 없습니다." />}
      </div>
    </section>
  );
}
