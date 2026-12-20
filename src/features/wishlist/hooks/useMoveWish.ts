import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { useToast } from '@/shared/ui/Toast';

import { wishlistKeys } from '../api/queryKeys';
import { wishlistRepository } from '../api/wishlistRepository';

export function useMoveWish() {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const { mutate } = useMutation({
    mutationKey: wishlistKeys.change,
    scope: { id: 'wishlist' },
    networkMode: 'always',
    mutationFn: ({ bookId, targetSlot }: { bookId: string; targetSlot: number }) =>
      wishlistRepository.move(bookId, targetSlot),
    onError: () => showToast({ message: '책 위치를 저장하지 못했습니다. 다시 시도해 주세요.' }),
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: wishlistKeys.change }) === 1) {
        return queryClient.invalidateQueries({ queryKey: wishlistKeys.list, exact: true });
      }
    },
  });

  return useCallback(
    (bookId: string, targetSlot: number) => mutate({ bookId, targetSlot }),
    [mutate],
  );
}
