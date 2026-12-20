import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { wishlistRepository } from '@/features/wishlist/api/wishlistRepository';
import { createBook } from '@/test/fixtures';
import { reachListEnd, renderApp } from '@/test/renderApp';

const STORAGE_KEY = 'cdri-books:wishlist';

async function saveWishes(...titles: string[]) {
  for (const [index, title] of titles.entries()) {
    await wishlistRepository.save({
      book: createBook({ id: title, title }),
      wishedAt: titles.length - index,
    });
  }
}

const bookTitles = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
const storedTitles = async () => (await wishlistRepository.list()).map(({ book }) => book.title);

describe('내가 찜한 책', () => {
  it('책장 보기에서 고른 책의 정보를 보여 주고 옮긴 자리도 저장한다', async () => {
    await saveWishes('가', '나');
    const { router, user } = renderApp('/wishlist');
    await user.click(screen.getByRole('link', { name: '책장 보기' }));
    expect(router.state.location.search).toBe('?view=shelf');

    await user.click(await screen.findByRole('button', { name: '가 상세보기' }));
    const details = within(screen.getByRole('complementary', { name: '선택한 책 정보' }));
    expect(details.getByRole('heading', { name: '가' })).toBeVisible();
    expect(details.getByText('책 소개입니다.')).toBeVisible();

    screen.getByRole('button', { name: '가 옮기기' }).focus();
    await user.keyboard(' {ArrowDown}{ArrowRight}{Enter}');

    const secondShelf = within(screen.getByRole('list', { name: '2번째 선반' }));
    expect(await secondShelf.findByRole('button', { name: '가 상세보기' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(secondShelf.getByRole('button', { name: '가 옮기기' })).toHaveFocus();
    expect(details.getByRole('heading', { name: '가' })).toBeVisible();
    expect((await wishlistRepository.list()).find(({ book }) => book.id === '가')?.shelfSlot).toBe(
      13,
    );

    await user.click(screen.getByRole('link', { name: '목록 보기' }));
    expect(router.state.location.search).toBe('');
    expect(await screen.findByRole('heading', { name: '가', level: 3 })).toBeVisible();
  });

  it('좁은 화면에서는 하단에서 상세를 열고 원래 표지로 포커스를 돌려준다', async () => {
    const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({
        media: query,
        matches: false,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
      }),
    });

    try {
      await saveWishes('가');
      const { user } = renderApp('/wishlist?view=shelf');
      const cover = await screen.findByRole('button', { name: '가 상세보기' });
      await user.click(cover);

      const sheet = within(await screen.findByRole('dialog', { name: '가' }));
      expect(sheet.getByText('책 소개입니다.')).toBeVisible();
      await user.click(sheet.getByRole('button', { name: '책 상세 닫기' }));
      await waitFor(() => expect(cover).toHaveFocus());
    } finally {
      cleanup();
      if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia);
      else Reflect.deleteProperty(window, 'matchMedia');
    }
  });

  it('실행 취소하면 원래 자리로 돌아온다', async () => {
    await saveWishes('가', '나', '다');
    const { user } = renderApp('/wishlist');

    await user.click(await screen.findByRole('button', { name: '나 찜하기' }));
    await waitFor(() => expect(bookTitles()).toEqual(['가', '다']));
    expect(await storedTitles()).toEqual(['가', '다']);

    const undo = screen.getByRole('button', { name: '실행 취소' });
    expect(undo).not.toHaveFocus();
    await user.click(undo);
    await waitFor(() => expect(bookTitles()).toEqual(['가', '나', '다']));
    expect(await storedTitles()).toEqual(['가', '나', '다']);
  });

  it('키보드로 찜을 해제하면 실행 취소로 포커스를 옮기고, 취소한 뒤 목록 제목으로 돌아온다', async () => {
    await saveWishes(...Array.from({ length: 10 }, (_, index) => `책 ${index + 1}`));
    const { user } = renderApp('/wishlist');
    const firstWish = await screen.findByRole('button', { name: '책 1 찜하기' });

    firstWish.focus();
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('button', { name: '실행 취소' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('heading', { level: 1, name: '내가 찜한 책' })).toHaveFocus();
    await waitFor(async () => expect(await storedTitles()).toHaveLength(10));
    expect(bookTitles()[0]).toBe('책 1');
  });

  it('키보드로 찜 해제한 뒤 저장에 실패하면 목록 제목에서 다시 시작할 수 있다', async () => {
    await saveWishes('가');
    vi.spyOn(wishlistRepository, 'remove').mockRejectedValue(new Error('저장 실패'));
    const { user } = renderApp('/wishlist');
    const wish = await screen.findByRole('button', { name: '가 찜하기' });

    wish.focus();
    await user.keyboard('{Enter}');

    expect(await screen.findByText(/찜을 저장하지 못했습니다/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: '내가 찜한 책' })).toHaveFocus();
  });

  it('찜 해제를 저장하는 중에도 실행 취소하면 마지막 선택을 저장한다', async () => {
    await saveWishes('가');
    const remove = wishlistRepository.remove;
    const save = vi.spyOn(wishlistRepository, 'save');
    let finishRemove!: () => void;
    const pendingRemoval = new Promise<void>((resolve) => {
      finishRemove = resolve;
    });
    vi.spyOn(wishlistRepository, 'remove').mockImplementationOnce(async (id) => {
      await pendingRemoval;
      await remove(id);
    });
    const { user } = renderApp('/wishlist');

    await user.click(await screen.findByRole('button', { name: '가 찜하기' }));
    expect(await screen.findByText('찜한 책이 없습니다.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '실행 취소' }));
    await waitFor(() => expect(screen.queryByText('찜한 책이 없습니다.')).not.toBeInTheDocument());
    expect(save).not.toHaveBeenCalled();

    finishRemove();
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(bookTitles()).toEqual(['가']);
    expect(await storedTitles()).toEqual(['가']);
  });

  it('다른 탭에서 찜한 책을 새로고침 없이 반영한다', async () => {
    await saveWishes('가');
    renderApp('/wishlist');
    await screen.findByRole('heading', { level: 3, name: '가' });

    await wishlistRepository.save({ book: createBook({ id: '나', title: '나' }), wishedAt: 2 });
    fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY }));

    await screen.findByRole('heading', { level: 3, name: '나' });
    expect(bookTitles()).toEqual(['나', '가']);
  });

  it('저장에 실패한 책만 되돌리고, 그사이 해제한 다른 책은 그대로 둔다', async () => {
    await saveWishes('가', '나', '다');
    const remove = wishlistRepository.remove;
    vi.spyOn(wishlistRepository, 'remove').mockImplementation(async (id) => {
      if (id === '가') throw new Error('저장 실패');
      await remove(id);
    });
    const { user } = renderApp('/wishlist');

    await user.click(await screen.findByRole('button', { name: '가 찜하기' }));
    await user.click(screen.getByRole('button', { name: '나 찜하기' }));

    await waitFor(() => expect(bookTitles()).toEqual(['가', '다']));
    expect(await storedTitles()).toEqual(['가', '다']);
  });

  it('저장에 실패하면 알린다', async () => {
    await saveWishes('가');
    vi.spyOn(wishlistRepository, 'remove').mockRejectedValue(new Error('저장 실패'));
    const { user } = renderApp('/wishlist');

    await user.click(await screen.findByRole('button', { name: '가 찜하기' }));

    expect(await screen.findByText(/찜을 저장하지 못했습니다/)).toBeInTheDocument();
  });

  it('10권씩 나눠 보여 준다', async () => {
    await saveWishes(...Array.from({ length: 12 }, (_, index) => `책 ${index + 1}`));
    renderApp('/wishlist');

    await waitFor(() => expect(bookTitles()).toHaveLength(10));
    reachListEnd();
    await waitFor(() => expect(bookTitles()).toHaveLength(12));
  });

  it('저장된 값이 깨져 있으면 빈 목록으로 시작한다', async () => {
    localStorage.setItem(STORAGE_KEY, '{"version":1,"items":[{"book":null}]}');
    renderApp('/wishlist');

    expect(await screen.findByText('찜한 책이 없습니다.')).toBeInTheDocument();
  });
});
