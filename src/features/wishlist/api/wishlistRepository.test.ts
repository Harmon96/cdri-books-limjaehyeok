import { describe, expect, it, vi } from 'vitest';

import { createBook } from '@/test/fixtures';

import { getShelfSlots, SHELF_COLUMNS } from '../model/bookshelf';
import type { WishItem } from '../model/wishItem';
import { wishlistRepository, WISHLIST_STORAGE_KEY } from './wishlistRepository';

const wish = (id: string, wishedAt: number): WishItem => ({
  book: createBook({ id, title: id }),
  wishedAt,
});

const writeStoredWishes = (items: unknown[]) =>
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify({ version: 1, items }));

const shelfIds = async () =>
  getShelfSlots(await wishlistRepository.list()).map((item) => item?.book.id ?? null);

describe('책장 저장', () => {
  it.each([0, 1, 13, SHELF_COLUMNS * 4 - 1])(
    '책이 %i권이면 기본 선반 네 줄을 사용한다',
    async (count) => {
      writeStoredWishes(
        Array.from({ length: count }, (_, index) => wish(`책 ${index}`, count - index)),
      );

      expect(await shelfIds()).toHaveLength(SHELF_COLUMNS * 4);
    },
  );

  it('네 줄을 모두 채우면 이동할 빈 줄을 열고 다섯째 선반에 옮긴 책을 계속 보여 준다', async () => {
    const count = SHELF_COLUMNS * 4;
    writeStoredWishes(
      Array.from({ length: count }, (_, index) => wish(`책 ${index}`, count - index)),
    );

    const full = await shelfIds();
    expect(full.slice(count)).toEqual(Array(SHELF_COLUMNS).fill(null));

    await wishlistRepository.move('책 0', count + 1);
    await wishlistRepository.remove('책 1');

    const moved = await shelfIds();
    expect(moved).toHaveLength(SHELF_COLUMNS * 5);
    expect(moved[count + 1]).toBe('책 0');
  });

  it('기존 찜 데이터를 저장 순서대로 배치하고 다른 선반의 빈칸을 유지한다', async () => {
    writeStoredWishes([wish('가', 2), wish('나', 1)]);
    expect(await shelfIds()).toEqual(['가', '나', ...Array(SHELF_COLUMNS * 4 - 2).fill(null)]);

    await wishlistRepository.move('가', SHELF_COLUMNS + 1);

    const slots = await shelfIds();
    expect(slots.slice(0, 2)).toEqual([null, '나']);
    expect(slots[SHELF_COLUMNS + 1]).toBe('가');
    expect(slots).toHaveLength(SHELF_COLUMNS * 4);
    expect((await wishlistRepository.list()).map((item) => item.book.id)).toEqual(['가', '나']);
  });

  it('다른 책이 놓인 칸으로 옮기면 두 위치를 한 번에 저장한다', async () => {
    writeStoredWishes([wish('가', 3), wish('나', 2), wish('다', 1)]);
    const write = vi.spyOn(Storage.prototype, 'setItem');

    await wishlistRepository.move('가', 2);

    expect(write).toHaveBeenCalledTimes(1);
    expect((await shelfIds()).slice(0, 3)).toEqual(['다', '나', '가']);
  });

  it('찜 해제를 실행 취소할 때 다른 책이 원래 칸에 있으면 가까운 빈칸에 둔다', async () => {
    writeStoredWishes([wish('가', 2), wish('나', 1)]);
    const [saved] = await wishlistRepository.list();
    expect(saved).toBeDefined();

    await wishlistRepository.remove('가');
    await wishlistRepository.save(wish('다', 3));
    expect((await shelfIds()).slice(0, 3)).toEqual([null, '나', '다']);

    await wishlistRepository.move('다', 0);
    await wishlistRepository.save(saved!);

    expect((await shelfIds()).slice(0, 3)).toEqual(['다', '나', '가']);
  });

  it('찜 해제를 실행 취소할 때 원래 칸이 비어 있으면 돌아간다', async () => {
    writeStoredWishes([{ ...wish('가', 2), shelfSlot: 5 }, wish('나', 1)]);
    const [saved] = await wishlistRepository.list();
    expect(saved).toBeDefined();

    await wishlistRepository.remove('가');
    await wishlistRepository.save(saved!);

    expect((await shelfIds())[5]).toBe('가');
  });

  it('손상되거나 중복된 위치 값만 다시 배치한다', async () => {
    writeStoredWishes([
      { ...wish('가', 4), shelfSlot: 2 },
      { ...wish('나', 3), shelfSlot: 2 },
      { ...wish('다', 2), shelfSlot: 5_000_000 },
      { ...wish('라', 1), shelfSlot: '7' },
    ]);

    expect((await shelfIds()).slice(0, 7)).toEqual([null, null, '가', '나', '다', '라', null]);
    expect((await wishlistRepository.list()).map((item) => item.book.id)).toEqual([
      '가',
      '나',
      '다',
      '라',
    ]);
  });

  it('없는 책이나 유효 범위를 벗어난 이동은 저장하지 않는다', async () => {
    writeStoredWishes([wish('가', 1)]);
    const write = vi.spyOn(Storage.prototype, 'setItem');

    await wishlistRepository.move('나', 1);
    await wishlistRepository.move('가', -1);
    await wishlistRepository.move('가', 5_000_000);
    await wishlistRepository.move('가', 0);

    expect(write).not.toHaveBeenCalled();
  });
});
