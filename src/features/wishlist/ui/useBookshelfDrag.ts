import { useMotionValue } from 'motion/react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from 'react';

import { SHELF_COLUMNS } from '../model/bookshelf';
import type { WishItem } from '../model/wishItem';

const DRAG_THRESHOLD = 6;
const SCROLL_EDGE = 64;
const LONG_PRESS_MS = 280;

interface DragOrigin {
  item: WishItem;
  slot: number;
  handle: HTMLButtonElement;
}

interface DragState extends DragOrigin {
  mode: 'pointer' | 'placement';
  width: number;
  height: number;
}

interface Point {
  x: number;
  y: number;
}

interface PendingMove {
  origin: DragOrigin;
  target: number;
  /** 옮기기 직전의 책 위치. 두께가 달라 함께 밀리는 옆 책까지 움직임을 잇는다. */
  starts: Map<string, Point>;
}

interface PointerDrag {
  id: number;
  origin: DragOrigin;
  startX: number;
  startY: number;
  x: number;
  y: number;
  activated: boolean;
  moved: boolean;
  /** 터치는 스크롤과 구분하기 위해 길게 눌렀을 때만 책을 집는다. */
  longPress?: number;
  bookRect: DOMRect;
}

const slotName = (slot: number) =>
  `${Math.floor(slot / SHELF_COLUMNS) + 1}번째 선반 ${(slot % SHELF_COLUMNS) + 1}번 칸`;

function getBookPositions(shelf: HTMLElement | null) {
  const tiles = shelf?.querySelectorAll<HTMLElement>('[data-shelf-cover-tile]') ?? [];
  return new Map(
    Array.from(tiles, (tile): [string, Point] => {
      const { left, top } = tile.getBoundingClientRect();
      return [tile.dataset.shelfCoverTile ?? '', { x: left, y: top }];
    }),
  );
}

function animateBookArrivals(shelf: HTMLElement | null, starts: Map<string, Point>) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  // 재생 중인 움직임이 다음 책의 측정에 섞이지 않도록 도착 위치를 먼저 모두 읽는다.
  const destinations = getBookPositions(shelf);
  for (const tile of shelf?.querySelectorAll<HTMLElement>('[data-shelf-cover-tile]') ?? []) {
    const id = tile.dataset.shelfCoverTile ?? '';
    const start = starts.get(id);
    const destination = destinations.get(id);
    if (!start || !destination) continue;
    const x = start.x - destination.x;
    const y = start.y - destination.y;
    if (Math.hypot(x, y) < 0.5) continue;

    // 먼 선반으로 옮길 때는 도착한 칸 근처에서부터 안착시킵니다.
    const limit = Math.min(1, 96 / Math.hypot(x, y));
    tile.animate?.(
      [{ transform: `translate(${x * limit}px, ${y * limit}px)` }, { transform: 'none' }],
      { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }
}

function nextSlot(slot: number, key: string, count: number) {
  const column = slot % SHELF_COLUMNS;

  switch (key) {
    case 'ArrowLeft':
      return column > 0 ? slot - 1 : slot;
    case 'ArrowRight':
      return column < SHELF_COLUMNS - 1 && slot + 1 < count ? slot + 1 : slot;
    case 'ArrowUp':
      return slot >= SHELF_COLUMNS ? slot - SHELF_COLUMNS : slot;
    case 'ArrowDown':
      return slot + SHELF_COLUMNS < count ? slot + SHELF_COLUMNS : slot;
    default:
      return slot;
  }
}

export function useBookshelfDrag(
  shelfRef: RefObject<HTMLDivElement | null>,
  slots: readonly (WishItem | null)[],
  onMove: (bookId: string, targetSlot: number) => void,
) {
  const pointer = useRef<PointerDrag | null>(null);
  const scrollFrame = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const pendingMove = useRef<PendingMove | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [targetSlot, setTargetSlot] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const previewX = useMotionValue(0);
  const previewY = useMotionValue(0);

  const getSlot = useCallback(
    (slot: number) => shelfRef.current?.querySelector<HTMLElement>(`[data-shelf-slot="${slot}"]`),
    [shelfRef],
  );

  const getSlotAtPoint = (x: number, y: number) => {
    const target = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-shelf-slot]');
    if (!target || !shelfRef.current?.contains(target)) return null;
    return Number(target.dataset.shelfSlot);
  };

  const stopScrolling = useCallback(() => {
    if (scrollFrame.current === null) return;
    window.cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = null;
  }, []);

  const clearPointer = useCallback(() => {
    const session = pointer.current;
    pointer.current = null;
    stopScrolling();
    window.clearTimeout(session?.longPress);
    if (session?.origin.handle.hasPointerCapture(session.id)) {
      session.origin.handle.releasePointerCapture(session.id);
    }
  }, [stopScrolling]);

  const cancelDrag = useCallback(() => {
    if (pointer.current?.activated) suppressClick.current = true;
    clearPointer();
    setDrag(null);
    setTargetSlot(null);
    setAnnouncement('책 옮기기를 취소했습니다.');
  }, [clearPointer]);

  const dragMode = drag?.mode;

  useEffect(() => {
    if (!dragMode) return;
    const cancelOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      cancelDrag();
    };
    const cancelWhenOutside = (event: globalThis.PointerEvent) => {
      if (
        dragMode === 'placement' &&
        event.target instanceof Node &&
        !shelfRef.current?.contains(event.target)
      ) {
        cancelDrag();
      }
    };
    window.addEventListener('keydown', cancelOnEscape);
    window.addEventListener('blur', cancelDrag);
    window.addEventListener('pointerdown', cancelWhenOutside);
    return () => {
      window.removeEventListener('keydown', cancelOnEscape);
      window.removeEventListener('blur', cancelDrag);
      window.removeEventListener('pointerdown', cancelWhenOutside);
    };
  }, [cancelDrag, dragMode, shelfRef]);

  useEffect(() => clearPointer, [clearPointer]);

  // 책을 집은 뒤에만 화면 스크롤을 막는다. React의 touchmove는 passive라 직접 등록한다.
  useEffect(() => {
    const shelf = shelfRef.current;
    const keepPageStill = (event: TouchEvent) => {
      if (pointer.current?.activated && event.cancelable) event.preventDefault();
    };
    shelf?.addEventListener('touchmove', keepPageStill, { passive: false });
    return () => shelf?.removeEventListener('touchmove', keepPageStill);
  }, [shelfRef]);

  useLayoutEffect(() => {
    const move = pendingMove.current;
    if (!move || slots[move.target]?.book.id !== move.origin.item.book.id) return;
    pendingMove.current = null;
    animateBookArrivals(shelfRef.current, move.starts);
    const active = document.activeElement;
    if (active === document.body || active === move.origin.handle) {
      const control = move.origin.handle.hasAttribute('data-shelf-handle')
        ? '[data-shelf-handle]'
        : '[data-shelf-book]';
      getSlot(move.target)
        ?.querySelector<HTMLButtonElement>(control)
        ?.focus({ preventScroll: true });
    }
  }, [getSlot, shelfRef, slots]);

  function finishDrag(origin: DragOrigin, destination: number | null) {
    if (destination === null) {
      cancelDrag();
      return;
    }
    const starts = getBookPositions(shelfRef.current);
    if (pointer.current?.activated) {
      starts.set(origin.item.book.id, { x: previewX.get(), y: previewY.get() });
    }
    clearPointer();
    setDrag(null);
    setTargetSlot(null);
    if (destination === origin.slot) {
      setAnnouncement(`${origin.item.book.title}, ${slotName(origin.slot)}.`);
      return;
    }
    pendingMove.current = {
      origin,
      target: destination,
      starts,
    };
    setAnnouncement(`${origin.item.book.title}, ${slotName(destination)}.`);
    onMove(origin.item.book.id, destination);
  }

  function beginPlacement(origin: DragOrigin) {
    pendingMove.current = null;
    setDrag({ ...origin, mode: 'placement', width: 0, height: 0 });
    setTargetSlot(origin.slot);
    setAnnouncement(`${origin.item.book.title}을 집었습니다. ${slotName(origin.slot)}.`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, origin: DragOrigin) {
    const activates = event.key === ' ' || event.key === 'Enter';
    if (activates) {
      event.preventDefault();
      if (event.repeat || drag?.mode === 'pointer') return;
      if (drag?.item.book.id === origin.item.book.id) {
        finishDrag(drag, targetSlot);
      } else {
        beginPlacement(origin);
      }
      return;
    }

    if (
      drag?.mode !== 'placement' ||
      drag.item.book.id !== origin.item.book.id ||
      targetSlot === null
    ) {
      return;
    }

    if (event.key === 'Tab') {
      cancelDrag();
      return;
    }
    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const target = nextSlot(targetSlot, event.key, slots.length);
    setTargetSlot(target);
    getSlot(target)?.scrollIntoView({ block: 'nearest' });
    setAnnouncement(slotName(target));
  }

  function handleHandleClick(event: MouseEvent<HTMLButtonElement>, origin: DragOrigin) {
    event.stopPropagation();
    if (drag?.item.book.id === origin.item.book.id) {
      cancelDrag();
    } else {
      beginPlacement(origin);
    }
  }

  function placeAt(slot: number) {
    if (drag?.mode === 'placement') finishDrag(drag, slot);
  }

  function startPointer(event: PointerEvent<HTMLButtonElement>, origin: DragOrigin) {
    if (event.button !== 0 || drag || pointer.current) return;
    const bookRect = origin.handle.parentElement?.getBoundingClientRect();
    if (!bookRect) return;
    pendingMove.current = null;
    const session: PointerDrag = {
      id: event.pointerId,
      origin,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      activated: false,
      moved: false,
      bookRect,
    };
    if (event.pointerType === 'touch') {
      session.longPress = window.setTimeout(() => pickUp(session), LONG_PRESS_MS);
    }
    pointer.current = session;
    origin.handle.setPointerCapture(event.pointerId);
  }

  function pickUp(session: PointerDrag) {
    session.activated = true;
    suppressClick.current = true;
    previewX.set(session.bookRect.left);
    previewY.set(session.bookRect.top);
    setTargetSlot(session.origin.slot);
    setDrag({
      ...session.origin,
      mode: 'pointer',
      width: session.bookRect.width,
      height: session.bookRect.height,
    });
    setAnnouncement(`${session.origin.item.book.title}을 집었습니다.`);
  }

  function scrollNearEdge() {
    scrollFrame.current = null;
    const session = pointer.current;
    if (!session?.activated) return;
    const { x, y } = session;
    if (x < 0 || x > window.innerWidth) return;
    const fromBottom = window.innerHeight - y;
    const nearTop = y >= 0 && y < SCROLL_EDGE;
    const nearBottom = fromBottom >= 0 && fromBottom < SCROLL_EDGE;
    if (!nearTop && !nearBottom) return;
    const speed = Math.ceil((SCROLL_EDGE - (nearTop ? y : fromBottom)) / 4);
    window.scrollBy(0, nearTop ? -speed : speed);
    setTargetSlot(getSlotAtPoint(x, y));
    scrollFrame.current = window.requestAnimationFrame(scrollNearEdge);
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    const session = pointer.current;
    if (!session || session.id !== event.pointerId) return;
    const dx = event.clientX - session.startX;
    const dy = event.clientY - session.startY;
    if (!session.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!session.activated) {
      if (session.longPress !== undefined) {
        clearPointer();
        return;
      }
      pickUp(session);
    }
    session.moved = true;
    session.x = event.clientX;
    session.y = event.clientY;
    previewX.set(session.bookRect.left + dx);
    previewY.set(session.bookRect.top + dy);
    setTargetSlot(getSlotAtPoint(event.clientX, event.clientY));
    scrollFrame.current ??= window.requestAnimationFrame(scrollNearEdge);
  }

  function finishPointer(event: PointerEvent<HTMLDivElement>) {
    const session = pointer.current;
    if (!session || session.id !== event.pointerId) return;
    if (session.activated && !session.moved) {
      // 길게 누르기만 하면 끌지 않고 놓을 칸을 눌러 옮길 수 있다.
      clearPointer();
      beginPlacement(session.origin);
    } else if (session.activated) {
      finishDrag(session.origin, getSlotAtPoint(event.clientX, event.clientY));
    } else {
      clearPointer();
    }
  }

  function cancelPointer(event: PointerEvent<HTMLDivElement>) {
    const session = pointer.current;
    if (session?.id !== event.pointerId) return;
    if (session.activated) cancelDrag();
    else clearPointer();
  }

  function preventPressMenu(event: MouseEvent<HTMLDivElement>) {
    if (pointer.current?.longPress !== undefined) event.preventDefault();
  }

  function resetSuppressedClick() {
    suppressClick.current = false;
  }

  function stopDragClick(event: MouseEvent<HTMLDivElement>) {
    if (!suppressClick.current) return;
    resetSuppressedClick();
    event.preventDefault();
    event.stopPropagation();
  }

  return {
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
  };
}
