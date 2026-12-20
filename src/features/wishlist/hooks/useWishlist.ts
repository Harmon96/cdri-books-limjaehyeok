import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { wishlistKeys } from '../api/queryKeys';
import { wishlistRepository } from '../api/wishlistRepository';

export const wishlistQuery = queryOptions({
  queryKey: wishlistKeys.list,
  queryFn: wishlistRepository.list,
  staleTime: Infinity,
  gcTime: Infinity,
  // 브라우저 저장소라 오프라인에서도 동작한다.
  networkMode: 'always',
});

export function useWishlist() {
  return useQuery(wishlistQuery);
}

/** 이 책의 찜 여부만 구독한다. 다른 책을 찜해도 다시 그려지지 않는다. */
export function useIsWished(bookId: string) {
  const { data: isWished = false } = useQuery({
    ...wishlistQuery,
    select: (items) => items.some((item) => item.book.id === bookId),
  });
  return isWished;
}

/** 다른 탭에서 바뀐 찜 목록을 따라간다. 앱에서 한 번만 호출한다. */
export function useWishlistSync() {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      wishlistRepository.subscribe(() => {
        if (!queryClient.isMutating({ mutationKey: wishlistKeys.change })) {
          void queryClient.invalidateQueries({ queryKey: wishlistKeys.list, exact: true });
        }
      }),
    [queryClient],
  );
}
