import { fireEvent, screen, waitFor } from '@testing-library/react';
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
