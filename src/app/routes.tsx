import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router';

import { SearchPage } from '@/pages/SearchPage';
import { WishlistPage } from '@/pages/WishlistPage';

import { AppLayout } from './AppLayout';

const UiPage = lazy(() => import('@/pages/UiPage'));

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <SearchPage /> },
      { path: '/wishlist', element: <WishlistPage /> },
      { path: '/ui', element: <UiPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
];
