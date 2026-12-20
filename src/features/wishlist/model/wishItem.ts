import { isBook, type Book } from '@/features/book';

/** 찜한 시점의 책을 통째로 보관한다. 이후 API 값이 바뀌어도 목록은 그대로다. */
export interface WishItem {
  book: Book;
  /** 정렬 기준이자, 실행 취소했을 때 원래 자리로 돌아가기 위한 값 */
  wishedAt: number;
  /** 책장의 칸 번호. 예전 찜 데이터에는 값이 없다. */
  shelfSlot?: number;
}

export function isWishItem(value: unknown): value is WishItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<Record<keyof WishItem, unknown>>;
  return typeof item.wishedAt === 'number' && isBook(item.book);
}

/** 최근에 찜한 책이 앞에 온다. 같은 책이 있으면 바꿔 넣는다. */
export function upsertWish(items: WishItem[], next: WishItem): WishItem[] {
  return [...removeWish(items, next.book.id), next].sort((a, b) => b.wishedAt - a.wishedAt);
}

export function removeWish(items: WishItem[], bookId: string): WishItem[] {
  return items.filter((item) => item.book.id !== bookId);
}
