import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, it, vi } from 'vitest';

import { AppProviders } from '@/app/AppProviders';
import { createQueryClient } from '@/app/queryClient';
import { createBook } from '@/test/fixtures';

import { wishlistRepository } from '../api/wishlistRepository';
import { useMoveWish } from './useMoveWish';
import { useToggleWish } from './useToggleWish';
import { useWishlist } from './useWishlist';

it('책 이동이 저장되기 전에 찜 해제를 눌러도 두 변경을 누른 순서대로 저장한다', async () => {
  const first = createBook({ id: '첫 책' });
  const second = createBook({ id: '둘째 책' });
  await wishlistRepository.save({ book: first, wishedAt: 2 });
  await wishlistRepository.save({ book: second, wishedAt: 1 });

  let finishMove!: () => void;
  const pendingMove = new Promise<void>((resolve) => {
    finishMove = resolve;
  });
  const realMove = wishlistRepository.move;
  const move = vi.spyOn(wishlistRepository, 'move').mockImplementation(async (id, slot) => {
    await pendingMove;
    await realMove(id, slot);
  });
  const remove = vi.spyOn(wishlistRepository, 'remove');
  const queryClient = createQueryClient();
  const { result } = renderHook(
    () => ({ items: useWishlist().data, move: useMoveWish(), toggle: useToggleWish(second) }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <AppProviders queryClient={queryClient}>{children}</AppProviders>
      ),
    },
  );
  await waitFor(() => expect(result.current.items).toHaveLength(2));

  try {
    act(() => result.current.move(first.id, 5));
    await waitFor(() => expect(move).toHaveBeenCalledOnce());
    act(() => result.current.toggle());
    await waitFor(() => expect(result.current.items).toHaveLength(1));
    expect(remove).not.toHaveBeenCalled();
  } finally {
    finishMove();
  }

  await waitFor(() =>
    expect(result.current.items).toMatchObject([{ book: { id: first.id }, shelfSlot: 5 }]),
  );
  expect(await wishlistRepository.list()).toMatchObject([{ book: { id: first.id }, shelfSlot: 5 }]);
});
