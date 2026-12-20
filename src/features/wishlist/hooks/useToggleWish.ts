import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Book } from '@/features/book';
import { useToast, type ToastActionFocus } from '@/shared/ui/Toast';

import { wishlistKeys } from '../api/queryKeys';
import { wishlistRepository } from '../api/wishlistRepository';
import { placeWishOnShelf } from '../model/bookshelf';
import { removeWish, type WishItem } from '../model/wishItem';

interface WishChange {
  item: WishItem;
  isWished: boolean;
}

const findWish = (items: WishItem[], bookId: string) =>
  items.find((item) => item.book.id === bookId);

/**
 * 화면을 먼저 바꾸고 저장은 뒤에서 한다.
 *
 * - 저장은 `scope`로 누른 순서대로 처리해 빠르게 여러 번 눌러도 마지막 상태가 남는다.
 * - 실패하면 목록 전체가 아니라 그 책만 되돌린다. 그사이 찜한 다른 책은 유지된다.
 */
export function useChangeWish() {
  const queryClient = useQueryClient();
  const showToast = useToast();

  const updateItems = (update: (items: WishItem[]) => WishItem[]) =>
    queryClient.setQueryData<WishItem[]>(wishlistKeys.list, (items = []) => update(items));

  return useMutation({
    mutationKey: wishlistKeys.change,
    scope: { id: 'wishlist' },
    networkMode: 'always',
    mutationFn: ({ item, isWished }: WishChange) =>
      isWished ? wishlistRepository.save(item) : wishlistRepository.remove(item.book.id),
    onMutate: ({ item, isWished }) => {
      void queryClient.cancelQueries({ queryKey: wishlistKeys.list, exact: true });
      const items = queryClient.getQueryData<WishItem[]>(wishlistKeys.list) ?? [];
      const previous = findWish(items, item.book.id);

      updateItems((current) =>
        isWished ? placeWishOnShelf(current, item) : removeWish(current, item.book.id),
      );
      return { previous };
    },
    onError: (_error, { item }, context) => {
      const previous = context?.previous;
      updateItems((current) =>
        previous ? placeWishOnShelf(current, previous) : removeWish(current, item.book.id),
      );
      showToast({ message: '찜을 저장하지 못했습니다. 다시 시도해 주세요.' });
    },
    onSettled: () => {
      // 남은 변경이 없을 때만 저장된 값과 맞춘다. 앞당겨 읽으면 뒤의 변경을 덮는다.
      if (queryClient.isMutating({ mutationKey: wishlistKeys.change }) === 1) {
        return queryClient.invalidateQueries({ queryKey: wishlistKeys.list, exact: true });
      }
    },
  });
}

export function useToggleWish(book: Book) {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const { mutate } = useChangeWish();

  return (undoFocus?: ToastActionFocus) => {
    const items = queryClient.getQueryData<WishItem[]>(wishlistKeys.list) ?? [];
    const wished = findWish(items, book.id);

    if (!wished) {
      mutate({ item: { book, wishedAt: Date.now() }, isWished: true });
      return;
    }

    showToast({
      message: '찜 목록에서 삭제했습니다.',
      action: {
        label: '실행 취소',
        onClick: () => mutate({ item: wished, isWished: true }),
        focus: undoFocus,
      },
    });
    mutate({ item: wished, isWished: false });
  };
}
