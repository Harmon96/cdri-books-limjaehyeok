import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, type ReactNode } from 'react';

import { useInView } from '@/shared/hooks/useInView';
import { ErrorState } from '@/shared/ui/ErrorState';
import { motionTransition } from '@/styles/motion';

import type { Book } from '../model/book';
import { BookListItem } from './BookListItem';
import { BookListSkeleton } from './BookListSkeleton';

const STAGGER_COUNT = 10;
const STAGGER_MS = 30;

interface BookListProps {
  books: Book[];
  label: string;
  renderWishButton?: (book: Book) => ReactNode;
  hasNextPage?: boolean;
  isLoadingNext?: boolean;
  isNextError?: boolean;
  onLoadMore?: () => void;
  /** 책이 빠지거나 돌아올 때 행을 접고 펼친다. */
  animateChanges?: boolean;
  onRemoved?: () => void;
}

/** 검색 결과와 찜 목록이 함께 쓰는 무한 스크롤 목록. 데이터가 어디서 왔는지는 모른다. */
export function BookList({
  books,
  label,
  renderWishButton,
  hasNextPage = false,
  isLoadingNext = false,
  isNextError = false,
  onLoadMore,
  animateChanges = false,
  onRemoved,
}: BookListProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isNearEnd = useInView(sentinelRef, '400px');
  // 실패한 요청은 자동으로 반복하지 않고 사용자의 다시 시도를 기다린다.
  const shouldLoadMore = isNearEnd && hasNextPage && !isLoadingNext && !isNextError;

  useEffect(() => {
    if (shouldLoadMore) onLoadMore?.();
  }, [shouldLoadMore, onLoadMore]);

  return (
    <div aria-busy={isLoadingNext}>
      <ul aria-label={label}>
        <AnimatePresence initial={false} onExitComplete={onRemoved}>
          {books.map((book, index) => (
            <m.li
              key={book.id}
              initial={animateChanges ? { height: 0, opacity: 0 } : false}
              animate={{ height: 'auto', opacity: 1 }}
              exit={animateChanges ? { height: 0, opacity: 0 } : undefined}
              transition={motionTransition.collapse}
              className="overflow-clip border-b border-line [contain-intrinsic-size:auto_100px] [content-visibility:auto]"
            >
              <div
                className={index < STAGGER_COUNT ? 'animate-rise' : undefined}
                style={
                  index < STAGGER_COUNT ? { animationDelay: `${index * STAGGER_MS}ms` } : undefined
                }
              >
                <BookListItem book={book} renderWishButton={renderWishButton} />
              </div>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>

      {isLoadingNext && <BookListSkeleton count={2} />}
      {isNextError && onLoadMore && (
        <ErrorState message="다음 결과를 불러오지 못했습니다." onRetry={onLoadMore} />
      )}
      <div ref={sentinelRef} />
    </div>
  );
}
