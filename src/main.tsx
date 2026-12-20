import '@/styles/global.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { AppProviders } from '@/app/AppProviders';
import { createQueryClient } from '@/app/queryClient';
import { routes } from '@/app/routes';
import { wishlistQuery } from '@/features/wishlist';

const container = document.getElementById('root');
if (!container) throw new Error('#root를 찾을 수 없습니다.');

const queryClient = createQueryClient();
const router = createBrowserRouter(routes);

// 빈 하트가 보였다가 채워지지 않도록 저장된 찜을 먼저 읽는다.
await queryClient.prefetchQuery(wishlistQuery);

createRoot(container).render(
  <StrictMode>
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
