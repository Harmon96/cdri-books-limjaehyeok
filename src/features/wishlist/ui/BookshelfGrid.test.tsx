import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppProviders } from '@/app/AppProviders';
import { createQueryClient } from '@/app/queryClient';
import { createBook } from '@/test/fixtures';

import { SHELF_COLUMNS } from '../model/bookshelf';
import type { WishItem } from '../model/wishItem';
import { BookshelfGrid } from './BookshelfGrid';

const first = { book: createBook({ id: 'first', title: '첫 번째 책' }), wishedAt: 1 };
const second = { book: createBook({ id: 'second', title: '두 번째 책' }), wishedAt: 2 };
const createSlots = (books: Record<number, WishItem>) =>
  Array.from({ length: SHELF_COLUMNS * 2 }, (_, slot) => books[slot] ?? null);
const initialSlots = createSlots({ 0: first, 1: second });
/** 둘째 선반의 2번 칸 */
const belowSlot = SHELF_COLUMNS + 1;
const firstBook = () => screen.getByRole('button', { name: '첫 번째 책 상세보기' });
const firstHandle = () => screen.getByRole('button', { name: '첫 번째 책 옮기기' });

function setUp() {
  const onMove = vi.fn();
  const onSelect = vi.fn();
  const client = createQueryClient();
  const createUi = (slots = initialSlots) => (
    <AppProviders queryClient={client}>
      <BookshelfGrid slots={slots} selectedBookId="first" onSelect={onSelect} onMove={onMove} />
    </AppProviders>
  );

  const view = render(createUi());
  return { ...view, createUi, onMove, onSelect, user: userEvent.setup() };
}

it('책등을 누르면 상세를 열고, 옮기기 버튼은 별도로 동작한다', async () => {
  const { user, onMove, onSelect } = setUp();

  expect(firstBook()).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: '두 번째 책 상세보기' }));
  expect(onSelect).toHaveBeenCalledWith('second');
  await user.click(firstHandle());
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(onMove).not.toHaveBeenCalled();
});

it('키보드로 다음 선반에 옮긴 뒤 이동한 책 손잡이로 포커스를 돌린다', async () => {
  const { user, onMove, onSelect, rerender, createUi } = setUp();

  firstHandle().focus();
  await user.keyboard('[Space]{ArrowDown}{ArrowRight}{Enter}');

  expect(onMove).toHaveBeenCalledExactlyOnceWith('first', belowSlot);
  expect(onSelect).not.toHaveBeenCalled();
  rerender(createUi(createSlots({ 1: second, [belowSlot]: first })));
  expect(firstHandle()).toHaveFocus();
  expect(screen.getByText('첫 번째 책, 2번째 선반 2번 칸.')).toHaveAttribute('role', 'status');
});

it('칸을 눌러 배치를 확정할 수 있고 Escape로는 저장 없이 취소한다', async () => {
  const { user, onMove, onSelect } = setUp();

  await user.click(firstHandle());
  await user.keyboard('{ArrowRight}{Escape}');
  expect(onMove).not.toHaveBeenCalled();
  expect(screen.getByText('책 옮기기를 취소했습니다.')).toHaveAttribute('role', 'status');

  await user.click(firstHandle());
  await user.click(screen.getByRole('button', { name: '두 번째 책 상세보기' }));

  expect(onMove).toHaveBeenCalledExactlyOnceWith('first', 1);
  expect(onSelect).not.toHaveBeenCalled();
});

describe('책을 직접 끌 때', () => {
  const elementFromPoint = vi.fn<() => Element | null>();

  beforeEach(() => {
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: elementFromPoint,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(document, 'elementFromPoint');
  });

  function setUpPointer() {
    const view = setUp();
    const book = firstBook();
    book.setPointerCapture = vi.fn();
    book.releasePointerCapture = vi.fn();
    const target = view.container.querySelector(`[data-shelf-slot="${belowSlot}"]`);
    if (!target) throw new Error('드롭할 빈칸이 필요합니다.');
    elementFromPoint.mockReturnValue(target);
    return { ...view, book, target };
  }

  const start = { pointerId: 1, button: 0, clientX: 10, clientY: 10 };
  const destination = { pointerId: 1, clientX: 70, clientY: 40 };

  it('놓은 칸에 저장하고 책장이 아닌 곳에 놓으면 취소한다', () => {
    const { book, onMove, onSelect } = setUpPointer();

    fireEvent.pointerDown(book, start);
    fireEvent.pointerMove(book, destination);
    fireEvent.pointerUp(book, destination);
    fireEvent.click(book);
    expect(onMove).toHaveBeenCalledExactlyOnceWith('first', belowSlot);
    expect(onSelect).not.toHaveBeenCalled();

    elementFromPoint.mockReturnValue(null);
    fireEvent.pointerDown(book, start);
    fireEvent.pointerMove(book, destination);
    fireEvent.pointerUp(book, destination);
    expect(onMove).toHaveBeenCalledTimes(1);
  });

  it('터치로 바로 밀면 스크롤로 보고, 길게 누른 뒤에만 책을 옮긴다', () => {
    vi.useFakeTimers();
    const { book, onMove } = setUpPointer();
    const touch = { ...start, pointerType: 'touch' };

    fireEvent.pointerDown(book, touch);
    fireEvent.pointerMove(book, destination);
    act(() => vi.advanceTimersByTime(500));
    fireEvent.pointerUp(book, destination);
    expect(onMove).not.toHaveBeenCalled();

    fireEvent.pointerDown(book, touch);
    act(() => vi.advanceTimersByTime(500));
    fireEvent.pointerMove(book, destination);
    fireEvent.pointerUp(book, destination);
    expect(onMove).toHaveBeenCalledExactlyOnceWith('first', belowSlot);
  });

  it('길게 눌렀다 떼면 끌지 않고 칸을 눌러 옮길 수 있다', () => {
    vi.useFakeTimers();
    const { book, target, onMove } = setUpPointer();

    fireEvent.pointerDown(book, { ...start, pointerType: 'touch' });
    act(() => vi.advanceTimersByTime(500));
    fireEvent.pointerUp(book, start);
    expect(onMove).not.toHaveBeenCalled();

    fireEvent.pointerDown(target, { ...start, pointerType: 'touch' });
    fireEvent.click(target);
    expect(onMove).toHaveBeenCalledExactlyOnceWith('first', belowSlot);
  });
});
