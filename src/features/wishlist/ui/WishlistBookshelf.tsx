import { Dialog } from 'radix-ui';
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router';

import { Button } from '@/shared/ui/Button';
import { CloseIcon } from '@/shared/ui/icons';

import { useMoveWish } from '../hooks/useMoveWish';
import { getShelfSlots } from '../model/bookshelf';
import type { WishItem } from '../model/wishItem';
import { BookshelfDetails } from './BookshelfDetails';
import { BookshelfGrid } from './BookshelfGrid';
import styles from './WishlistBookshelf.module.css';

const WIDE_BOOKSHELF_QUERY = '(min-width: 900px)';

function subscribeToWideLayout(onChange: () => void) {
  const query = window.matchMedia?.(WIDE_BOOKSHELF_QUERY);
  query?.addEventListener('change', onChange);
  return () => query?.removeEventListener('change', onChange);
}

function isWideLayout() {
  return window.matchMedia?.(WIDE_BOOKSHELF_QUERY).matches ?? true;
}

interface WishlistBookshelfProps {
  items: readonly WishItem[];
  focusTitle: () => void;
}

export default function WishlistBookshelf({ items, focusTitle }: WishlistBookshelfProps) {
  const wideLayout = useSyncExternalStore(subscribeToWideLayout, isWideLayout);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const lastSelectedBookId = useRef<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const moveBook = useMoveWish();
  const slots = useMemo(() => getShelfSlots(items), [items]);
  const selectedBook = items.find(({ book }) => book.id === selectedBookId)?.book;

  const handleSelect = (bookId: string) => {
    lastSelectedBookId.current = bookId;
    setSelectedBookId(bookId);
  };

  const restoreCoverFocus = (event: Event) => {
    event.preventDefault();
    // 찜 해제 직후 실행 취소에 포커스가 갔다면 그 위치를 유지한다.
    const activeElement = document.activeElement;
    if (activeElement && activeElement !== document.body && activeElement.isConnected) return;

    const covers = gridRef.current?.querySelectorAll<HTMLButtonElement>('[data-shelf-book]') ?? [];
    const cover = Array.from(covers).find(
      (button) => button.dataset.shelfBook === lastSelectedBookId.current,
    );
    if (cover) cover.focus({ preventScroll: true });
    else focusTitle();
  };

  return (
    <div className="grid items-start gap-6 min-[900px]:grid-cols-[minmax(0,1fr)_320px]">
      <div ref={gridRef} className="min-w-0 space-y-4">
        <BookshelfGrid
          slots={slots}
          selectedBookId={selectedBook?.id ?? null}
          onSelect={handleSelect}
          onMove={moveBook}
        />
        {items.length === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line px-4 py-3">
            <p className="text-body-2 text-ink-secondary">책을 찜하면 책장에 꽂힙니다.</p>
            <Button asChild variant="outline" size="sm">
              <Link to="/">도서 검색</Link>
            </Button>
          </div>
        )}
      </div>

      {wideLayout ? (
        <>
          <span className="sr-only" aria-live="polite">
            {selectedBook ? `${selectedBook.title} 상세 정보를 표시했습니다.` : ''}
          </span>
          <aside
            aria-label="선택한 책 정보"
            className="shadow-sm sticky top-6 max-h-[calc(100dvh-48px)] min-w-0 overflow-auto rounded-[20px] border border-line bg-surface"
          >
            {selectedBook ? (
              <BookshelfDetails key={selectedBook.id} book={selectedBook} focusTitle={focusTitle} />
            ) : (
              <div className="grid min-h-71 place-content-center justify-items-center gap-5 bg-surface-muted/55 p-6 text-center">
                <div
                  aria-hidden="true"
                  className="rounded-r-lg rounded-l-sm relative h-17 w-12 -rotate-6 border border-line bg-surface shadow-[4px_4px_0_var(--surface-strong)] after:absolute after:inset-y-0 after:left-2 after:w-px after:bg-line"
                />
                <p className="text-body-2 text-ink-secondary">
                  책을 선택하면 상세 정보를 볼 수 있어요.
                </p>
              </div>
            )}
          </aside>
        </>
      ) : (
        <Dialog.Root
          open={Boolean(selectedBook)}
          onOpenChange={(open) => {
            if (!open) setSelectedBookId(null);
          }}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/45 motion-safe:animate-appear" />
            <Dialog.Content
              aria-describedby={undefined}
              onCloseAutoFocus={restoreCoverFocus}
              className={`${styles.sheet} fixed inset-x-0 bottom-0 z-50 max-h-[min(88dvh,760px)] overflow-auto overscroll-contain rounded-t-[24px] bg-surface pb-[env(safe-area-inset-bottom)] shadow-popup outline-hidden`}
            >
              <Dialog.Close
                aria-label="책 상세 닫기"
                className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full border border-line bg-surface text-icon"
              >
                <CloseIcon className="size-5" />
              </Dialog.Close>
              {selectedBook && (
                <BookshelfDetails
                  key={selectedBook.id}
                  book={selectedBook}
                  inDialog
                  focusTitle={focusTitle}
                  onRemove={() => setSelectedBookId(null)}
                />
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  );
}
