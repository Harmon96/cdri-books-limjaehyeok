import { upsertWish, type WishItem } from './wishItem';

export const SHELF_COLUMNS = 12;
const MIN_ROWS = 4;
const MIN_SLOT_LIMIT = SHELF_COLUMNS * 12;

type PlacedWish = WishItem & { shelfSlot: number };

// 정상적인 책 수에 맞춰 칸을 늘리고, 망가진 저장값으로 화면이 지나치게 길어지는 것을 막는다.
const getSlotLimit = (bookCount: number) =>
  Math.max(MIN_SLOT_LIMIT, (Math.ceil(bookCount / SHELF_COLUMNS) + 1) * SHELF_COLUMNS);

function isValidSlot(slot: unknown, limit: number): slot is number {
  return typeof slot === 'number' && Number.isInteger(slot) && slot >= 0 && slot < limit;
}

function getNearestEmptySlot(occupied: Set<number>, preferred: number, limit: number) {
  for (let distance = 0; distance < limit; distance += 1) {
    const after = preferred + distance;
    const before = preferred - distance;
    if (after < limit && !occupied.has(after)) return after;
    if (before >= 0 && !occupied.has(before)) return before;
  }
  // 칸 수는 책 수보다 적어도 한 줄 더 많다.
  throw new Error('책장에 빈칸이 없습니다.');
}

/** 이미 배치한 책을 먼저 고정한 뒤, 위치가 없는 책을 기존 목록 순서대로 배치한다. */
export function placeSavedWishes(items: readonly WishItem[]): PlacedWish[] {
  const limit = getSlotLimit(items.length);
  const occupied = new Set<number>();
  let lastSlot = -1;
  const slots = items.map(({ shelfSlot }) => {
    if (!isValidSlot(shelfSlot, limit) || occupied.has(shelfSlot)) return null;
    occupied.add(shelfSlot);
    lastSlot = Math.max(lastSlot, shelfSlot);
    return shelfSlot;
  });

  let nextSlot = lastSlot + 1;
  let firstEmptySlot = 0;
  return items.map((item, index) => {
    const savedSlot = slots[index];
    if (savedSlot !== null && savedSlot !== undefined) return { ...item, shelfSlot: savedSlot };

    if (nextSlot >= limit) {
      while (occupied.has(firstEmptySlot)) firstEmptySlot += 1;
    }
    const shelfSlot = nextSlot < limit ? nextSlot : firstEmptySlot;
    nextSlot += 1;
    occupied.add(shelfSlot);
    return { ...item, shelfSlot };
  });
}

export function getShelfSlots(items: readonly WishItem[]): (WishItem | null)[] {
  const placed = placeSavedWishes(items);
  const lastSlot = placed.reduce((last, item) => Math.max(last, item.shelfSlot), -1);
  const rowCount = Math.max(MIN_ROWS, Math.ceil((lastSlot + 1) / SHELF_COLUMNS));
  const visibleSlots = rowCount * SHELF_COLUMNS;
  // 배치할 빈칸이 모두 찼을 때만 아래에 한 줄을 더 열어 준다.
  const emptyRow = visibleSlots === placed.length ? SHELF_COLUMNS : 0;
  const length = Math.min(getSlotLimit(items.length), visibleSlots + emptyRow);
  const slots = Array<WishItem | null>(length).fill(null);
  for (const item of placed) slots[item.shelfSlot] = item;
  return slots;
}

/** 새 찜은 마지막에, 실행 취소한 찜은 이전 칸에서 가장 가까운 빈칸에 둔다. */
export function placeWishOnShelf(items: WishItem[], item: WishItem) {
  const existing = placeSavedWishes(items);
  const otherSlots = existing.filter((saved) => saved.book.id !== item.book.id);
  const occupied = new Set(otherSlots.map(({ shelfSlot }) => shelfSlot));
  const limit = getSlotLimit(otherSlots.length + 1);
  const lastSlot = otherSlots.reduce((last, saved) => Math.max(last, saved.shelfSlot), -1);
  const ownSlot = existing.find((saved) => saved.book.id === item.book.id)?.shelfSlot;
  const requested = item.shelfSlot ?? ownSlot;
  const preferred = isValidSlot(requested, limit) ? requested : Math.min(lastSlot + 1, limit - 1);
  return upsertWish(existing, {
    ...item,
    shelfSlot: getNearestEmptySlot(occupied, preferred, limit),
  });
}

/** 배열 순서를 유지한 채 두 칸만 교환한다. */
export function moveWishOnShelf(items: readonly WishItem[], bookId: string, targetSlot: number) {
  if (!isValidSlot(targetSlot, getSlotLimit(items.length))) return null;
  const placed = placeSavedWishes(items);
  const source = placed.find((item) => item.book.id === bookId);
  if (!source || source.shelfSlot === targetSlot) return null;

  return placed.map((item) => {
    if (item === source) return { ...item, shelfSlot: targetSlot };
    if (item.shelfSlot === targetSlot) return { ...item, shelfSlot: source.shelfSlot };
    return item;
  });
}
