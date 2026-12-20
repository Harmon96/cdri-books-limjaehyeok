import { screen, waitFor } from '@testing-library/react';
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

    await user.click(screen.getByRole('button', { name: '실행 취소' }));
    await waitFor(() => expect(bookTitles()).toEqual(['가', '나', '다']));
    expect(await storedTitles()).toEqual(['가', '나', '다']);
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
