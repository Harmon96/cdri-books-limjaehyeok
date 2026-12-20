import * as m from 'motion/react-m';
import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { EMPTY_SLOT_THICKNESS, getBookSpine } from '../model/bookSpine';
import { SHELF_COLUMNS } from '../model/bookshelf';
import type { WishItem } from '../model/wishItem';
import styles from './BookshelfGrid.module.css';
import { BookSpine } from './BookSpine';
import { useBookshelfDrag } from './useBookshelfDrag';

interface BookshelfGridProps {
  slots: readonly (WishItem | null)[];
  selectedBookId: string | null;
  onSelect: (bookId: string) => void;
  onMove: (bookId: string, targetSlot: number) => void;
}

export function BookshelfGrid({ slots, selectedBookId, onSelect, onMove }: BookshelfGridProps) {
  const instructionsId = useId();
  const shelfRef = useRef<HTMLDivElement>(null);
  const {
    drag,
    targetSlot,
    announcement,
    previewX,
    previewY,
    handleKeyDown,
    handleHandleClick,
    placeAt,
    startPointer,
    movePointer,
    finishPointer,
    cancelPointer,
    resetSuppressedClick,
    stopDragClick,
    preventPressMenu,
  } = useBookshelfDrag(shelfRef, slots, onMove);
  const rowCount = Math.ceil(slots.length / SHELF_COLUMNS);
  const isPlacing = drag?.mode === 'placement';
  const pointerDrag = drag?.mode === 'pointer' ? drag : null;

  return (
    <>
      <p id={instructionsId} className="sr-only">
        책을 잡아 다른 칸으로 끌어 놓으세요. 터치로는 책을 길게 누른 뒤 끌거나 놓을 칸을 누릅니다.
        키보드로는 옮기기 버튼에서 스페이스나 엔터로 집고 방향키로 이동한 뒤 스페이스나 엔터로
        놓습니다. Esc를 누르면 취소합니다.
      </p>
      <div
        ref={shelfRef}
        className={styles.shelf}
        data-dragging={!!drag}
        data-placing={isPlacing}
        onPointerDownCapture={resetSuppressedClick}
        onClickCapture={stopDragClick}
        onPointerMove={movePointer}
        onPointerUp={finishPointer}
        onPointerCancel={cancelPointer}
        onLostPointerCapture={cancelPointer}
        onContextMenu={preventPressMenu}
      >
        {Array.from({ length: rowCount }, (_, row) => {
          const rowStart = row * SHELF_COLUMNS;

          return (
            <ul key={rowStart} aria-label={`${row + 1}번째 선반`} className={styles.row}>
              {slots.slice(rowStart, rowStart + SHELF_COLUMNS).map((item, column) => {
                const slot = rowStart + column;
                const book = item?.book;
                const isOrigin = drag?.slot === slot;
                const isTarget = targetSlot === slot && !isOrigin;

                return (
                  <li
                    key={slot}
                    className={styles.slot}
                    data-shelf-slot={slot}
                    data-empty={!item}
                    data-origin={isOrigin}
                    data-target={isTarget}
                    style={{
                      flexGrow: book ? getBookSpine(book).thickness : EMPTY_SLOT_THICKNESS,
                    }}
                    onClick={() => placeAt(slot)}
                  >
                    {item && book && (
                      <div key={book.id} className={styles.book} data-shelf-cover-tile={book.id}>
                        <button
                          type="button"
                          className={styles.bookButton}
                          title={book.title}
                          aria-label={`${book.title} 상세보기`}
                          aria-pressed={selectedBookId === book.id}
                          data-shelf-book={book.id}
                          onPointerDown={(event) =>
                            startPointer(event, { item, slot, handle: event.currentTarget })
                          }
                          onClick={() => {
                            if (!isPlacing) onSelect(book.id);
                          }}
                        >
                          <BookSpine book={book} />
                        </button>
                        <button
                          type="button"
                          className={styles.handle}
                          data-shelf-handle
                          aria-label={`${book.title} 옮기기`}
                          aria-describedby={instructionsId}
                          aria-pressed={isPlacing && isOrigin}
                          onKeyDown={(event) =>
                            handleKeyDown(event, { item, slot, handle: event.currentTarget })
                          }
                          onClick={(event) =>
                            handleHandleClick(event, {
                              item,
                              slot,
                              handle: event.currentTarget,
                            })
                          }
                        >
                          <span className={styles.grip} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {pointerDrag &&
        createPortal(
          <m.div
            aria-hidden="true"
            className={styles.dragPreview}
            style={{
              x: previewX,
              y: previewY,
              width: pointerDrag.width,
              height: pointerDrag.height,
            }}
          >
            <BookSpine book={pointerDrag.item.book} />
          </m.div>,
          document.body,
        )}
    </>
  );
}
