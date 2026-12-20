import { useState } from 'react';

import type { Book } from '@/features/book';
import { cn } from '@/shared/lib/cn';
import { HeartIcon } from '@/shared/ui/icons';

import { useToggleWish } from '../hooks/useToggleWish';
import { useIsWished } from '../hooks/useWishlist';

interface WishButtonProps {
  book: Book;
  restoreUndoFocus?: () => void;
}

/** 크기는 놓인 자리를 따른다. 하트는 작게 보여도 누르는 영역은 넓다. */
export function WishButton({ book, restoreUndoFocus }: WishButtonProps) {
  const isWished = useIsWished(book.id);
  const toggleWish = useToggleWish(book);
  const [hasInteracted, setHasInteracted] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={isWished}
      aria-label={`${book.title} 찜하기`}
      className="relative block size-full rounded-full after:absolute after:-inset-[13px] desktop:after:-inset-2"
      onClick={(event) => {
        setHasInteracted(true);
        toggleWish(
          restoreUndoFocus
            ? { autoFocus: event.detail === 0, restore: restoreUndoFocus }
            : undefined,
        );
      }}
    >
      <HeartIcon
        filled={isWished}
        className={cn(
          'size-full transition-colors duration-(--duration-fast)',
          isWished ? 'text-like' : 'text-surface [filter:drop-shadow(0_0_1px_rgb(0_0_0/45%))]',
          hasInteracted && isWished && 'animate-heart',
        )}
      />
    </button>
  );
}
