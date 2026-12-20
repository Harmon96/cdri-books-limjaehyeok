import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { expect, it, vi } from 'vitest';

import { AppProviders } from '@/app/AppProviders';
import { createQueryClient } from '@/app/queryClient';

import { useToast } from './Toast';

function ToastTrigger() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const showToast = useToast();

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() =>
        showToast({
          message: '찜 목록에서 삭제했습니다.',
          action: {
            label: '실행 취소',
            onClick: () => undefined,
            focus: { autoFocus: true, restore: () => buttonRef.current?.focus() },
          },
        })
      }
    >
      토스트 보기
    </button>
  );
}

it('포인터와 키보드 포커스가 모두 떠나야 실행 취소 토스트의 만료 시간이 시작된다', async () => {
  vi.useFakeTimers();
  try {
    render(
      <AppProviders queryClient={createQueryClient()}>
        <ToastTrigger />
      </AppProviders>,
    );
    const trigger = screen.getByRole('button', { name: '토스트 보기' });
    fireEvent.click(trigger);
    const undo = screen.getByRole('button', { name: '실행 취소' });

    fireEvent.pointerOver(undo);
    fireEvent.pointerOut(undo);
    await act(() => vi.advanceTimersByTimeAsync(5100));
    expect(undo).toHaveFocus();

    fireEvent.pointerOver(undo);
    act(() => trigger.focus());
    await act(() => vi.advanceTimersByTimeAsync(5100));
    expect(undo).toBeInTheDocument();

    fireEvent.pointerOut(undo);
    await act(() => vi.advanceTimersByTimeAsync(5100));
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(undo).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  } finally {
    vi.useRealTimers();
  }
});
