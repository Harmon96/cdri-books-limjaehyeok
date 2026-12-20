import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { motionTransition } from '@/styles/motion';

const TOAST_DURATION = 5000;

interface ToastOptions {
  message: string;
  action?: { label: string; onClick: () => void };
}

interface ToastItem extends ToastOptions {
  id: number;
}

type ShowToast = (options: ToastOptions) => void;

const ToastContext = createContext<ShowToast | null>(null);

export function useToast() {
  const showToast = use(ToastContext);
  if (!showToast) throw new Error('useToast는 ToastProvider 안에서 사용해야 합니다.');
  return showToast;
}

/** 한 번에 하나만 보여 준다. 새 알림이 오면 이전 알림을 대신한다. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const showToast = useCallback<ShowToast>((options) => {
    setIsPaused(false);
    setToast((current) => ({ ...options, id: (current?.id ?? 0) + 1 }));
  }, []);

  useEffect(() => {
    if (!toast || isPaused) return;
    const timerId = window.setTimeout(() => setToast(null), TOAST_DURATION);
    return () => window.clearTimeout(timerId);
  }, [toast, isPaused]);

  const pauseHandlers = useMemo(
    () => ({
      onPointerEnter: () => setIsPaused(true),
      onPointerLeave: () => setIsPaused(false),
      onFocus: () => setIsPaused(true),
      onBlur: () => setIsPaused(false),
    }),
    [],
  );

  return (
    <ToastContext value={showToast}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-[max(24px,env(safe-area-inset-bottom))] z-50 flex justify-center"
      >
        <AnimatePresence mode="popLayout">
          {toast && (
            <m.div
              key={toast.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={motionTransition.base}
              className="pointer-events-auto flex min-h-12 items-center gap-4 rounded-control bg-ink px-5 text-body-2 text-surface shadow-popup"
              {...pauseHandlers}
            >
              <span>{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  className="-mr-2 min-h-11 px-2 font-bold underline underline-offset-4"
                  onClick={() => {
                    toast.action?.onClick();
                    setToast(null);
                  }}
                >
                  {toast.action.label}
                </button>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}
