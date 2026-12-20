import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { motionTransition } from '@/styles/motion';

const TOAST_DURATION = 5000;

export interface ToastActionFocus {
  autoFocus: boolean;
  restore: () => void;
}

interface ToastOptions {
  message: string;
  action?: { label: string; onClick: () => void; focus?: ToastActionFocus };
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
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [focusedId, setFocusedId] = useState<number | null>(null);
  const lastId = useRef(0);
  const focusedAction = useRef<{ button: HTMLButtonElement; restore?: () => void } | null>(null);

  const restoreFocus = useCallback(() => {
    const action = focusedAction.current;
    if (action?.button === document.activeElement) action.restore?.();
  }, []);

  const showToast = useCallback<ShowToast>(
    (options) => {
      restoreFocus();
      const id = ++lastId.current;
      setToast({ ...options, id });
    },
    [restoreFocus],
  );

  const dismissToast = useCallback(
    (id: number) => {
      if (lastId.current !== id) return;
      lastId.current += 1;
      restoreFocus();
      setToast(null);
    },
    [restoreFocus],
  );

  useEffect(() => {
    if (!toast || toast.id === hoveredId || toast.id === focusedId) return;
    const timerId = window.setTimeout(() => dismissToast(toast.id), TOAST_DURATION);
    return () => window.clearTimeout(timerId);
  }, [toast, hoveredId, focusedId, dismissToast]);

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
              onPointerEnter={() => setHoveredId(toast.id)}
              onPointerLeave={() => setHoveredId((id) => (id === toast.id ? null : id))}
            >
              <span>{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  autoFocus={toast.action.focus?.autoFocus}
                  className="-mr-2 min-h-11 px-2 font-bold underline underline-offset-4"
                  onFocus={(event) => {
                    focusedAction.current = {
                      button: event.currentTarget,
                      restore: toast.action?.focus?.restore,
                    };
                    setFocusedId(toast.id);
                  }}
                  onBlur={(event) => {
                    if (focusedAction.current?.button === event.currentTarget) {
                      focusedAction.current = null;
                    }
                    setFocusedId((id) => (id === toast.id ? null : id));
                  }}
                  onClick={() => {
                    if (lastId.current !== toast.id) return;
                    dismissToast(toast.id);
                    toast.action?.onClick();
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
