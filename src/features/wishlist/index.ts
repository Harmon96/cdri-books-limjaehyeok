import { lazy } from 'react';

export { useWishlist, useWishlistSync, wishlistQuery } from './hooks/useWishlist';
export { WishButton } from './ui/WishButton';

export const WishlistBookshelf = lazy(() => import('./ui/WishlistBookshelf'));
