import * as m from 'motion/react-m';
import { Dialog } from 'radix-ui';

import { BookCover, type Book } from '@/features/book';
import { formatPrice } from '@/shared/lib/formatPrice';
import { Button } from '@/shared/ui/Button';
import { motionTransition } from '@/styles/motion';

import { useToggleWish } from '../hooks/useToggleWish';

interface BookshelfDetailsProps {
  book: Book;
  inDialog?: boolean;
  focusTitle: () => void;
  onRemove?: () => void;
}

export function BookshelfDetails({ book, inDialog, focusTitle, onRemove }: BookshelfDetailsProps) {
  const toggleWish = useToggleWish(book);
  const price = formatPrice(book.discountPrice ?? book.price);

  return (
    <m.div
      // 위치를 움직이면 패널이 잠깐 넘쳐 스크롤바가 깜빡이므로 투명도만 바꾼다.
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={motionTransition.base}
    >
      <div className="relative isolate grid place-items-center overflow-hidden bg-surface-muted px-6 py-7 min-[900px]:py-8">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--surface),transparent_70%)]"
        />
        <div className="rounded-r-lg rounded-l-sm shadow-lg relative aspect-3/4 w-33 overflow-hidden ring-1 ring-ink/10 min-[900px]:w-42">
          <BookCover url={book.coverUrl} needsLarge />
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="min-w-0 space-y-1">
          {inDialog ? (
            <Dialog.Title className="text-title-2 leading-tight text-ink-title">
              {book.title}
            </Dialog.Title>
          ) : (
            <h2 className="text-title-2 leading-tight text-ink-title">{book.title}</h2>
          )}
          {book.authors.length > 0 && (
            <p className="text-body-2 text-ink-secondary">{book.authors.join(', ')}</p>
          )}
        </div>

        <div className="flex flex-wrap items-baseline gap-x-2">
          {book.discountPrice !== null && (
            <s className="text-body-2 text-ink-secondary">{formatPrice(book.price)}</s>
          )}
          <strong className="text-title-3 text-ink-title">{price}</strong>
        </div>

        <div className="flex gap-2">
          <Button asChild className="min-w-0 flex-1">
            <a href={book.detailUrl} target="_blank" rel="noopener noreferrer">
              구매하기<span className="sr-only"> (새 탭)</span>
            </a>
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="min-w-0 flex-1"
            onClick={(event) => {
              const keyboard = event.detail === 0;
              if (!inDialog && !keyboard) focusTitle();
              onRemove?.();
              toggleWish({ autoFocus: keyboard, restore: focusTitle });
            }}
          >
            찜 해제
          </Button>
        </div>

        <section className="space-y-1.5 border-t border-line pt-4" aria-label="책 소개">
          <h3 className="text-body-2 font-bold text-ink-title">책 소개</h3>
          <p className="text-body-2 whitespace-pre-line text-ink-secondary">
            {book.description || '등록된 책 소개가 없습니다.'}
          </p>
        </section>
      </div>
    </m.div>
  );
}
