import { Suspense } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';

import { useWishlistSync } from '@/features/wishlist';

const NAV_ITEMS = [
  { to: '/', label: '도서 검색' },
  { to: '/wishlist', label: '내가 찜한 책' },
];

export function AppLayout() {
  useWishlistSync();

  return (
    <>
      <header className="flex h-16 items-center justify-between gap-3 px-4 desktop:h-20 desktop:justify-start desktop:gap-[clamp(48px,20.83vw,400px)] desktop:px-[clamp(24px,8.33vw,160px)]">
        <Link
          to="/"
          className="text-title-3 whitespace-nowrap text-ink max-[359px]:text-[16px] desktop:text-title-1"
        >
          CERTICOS BOOKS
        </Link>
        <nav aria-label="주 메뉴" className="flex gap-3 desktop:gap-14">
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className="relative py-3 text-body-2 whitespace-nowrap after:absolute after:inset-x-0 after:bottom-2.5 after:h-px after:origin-left after:scale-x-0 after:bg-action after:transition-transform after:duration-(--duration-base) after:ease-(--ease-move) hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 desktop:py-0 desktop:text-body-1 desktop:after:-bottom-0.5"
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-[1008px] px-4 pb-24 desktop:px-6">
        <Suspense>
          <Outlet />
        </Suspense>
      </main>
      <ScrollRestoration />
    </>
  );
}
