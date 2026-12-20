import { readLocal, subscribeLocal, writeLocal } from '@/shared/lib/localStore';

import { moveWishOnShelf, placeSavedWishes, placeWishOnShelf } from '../model/bookshelf';
import { isWishItem, removeWish, type WishItem } from '../model/wishItem';

export const WISHLIST_STORAGE_KEY = 'cdri-books:wishlist';
const VERSION = 1;

interface StoredWishlist {
  version: typeof VERSION;
  items: WishItem[];
}

function isStoredWishlist(value: unknown): value is StoredWishlist {
  if (typeof value !== 'object' || value === null) return false;
  const stored = value as Partial<Record<keyof StoredWishlist, unknown>>;
  return (
    stored.version === VERSION && Array.isArray(stored.items) && stored.items.every(isWishItem)
  );
}

const read = () => readLocal(WISHLIST_STORAGE_KEY, isStoredWishlist)?.items ?? [];
const write = (items: WishItem[]) =>
  writeLocal(WISHLIST_STORAGE_KEY, { version: VERSION, items } satisfies StoredWishlist);

/**
 * 지금은 localStorage를 쓰지만 서버 API로 바꿔도 화면이 그대로이도록 비동기로 감싼다.
 * 용량 초과나 저장 차단은 거절된 Promise로 전달된다.
 */
export const wishlistRepository = {
  async list(): Promise<WishItem[]> {
    return placeSavedWishes(read());
  },
  async save(item: WishItem): Promise<void> {
    write(placeWishOnShelf(read(), item));
  },
  async remove(bookId: string): Promise<void> {
    write(removeWish(placeSavedWishes(read()), bookId));
  },
  async move(bookId: string, targetSlot: number): Promise<void> {
    const next = moveWishOnShelf(read(), bookId, targetSlot);
    if (next) write(next);
  },
  subscribe: (onChange: () => void) => subscribeLocal(WISHLIST_STORAGE_KEY, onChange),
};
