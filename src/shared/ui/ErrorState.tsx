import { cn } from '@/shared/lib/cn';

import { Button } from './Button';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
}

/** 조회 실패. 결과가 없는 화면과 구분하고 그 자리에서 다시 시도하게 한다. */
export function ErrorState({ message, onRetry, isRetrying = false, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex animate-appear flex-col items-center gap-5 py-10', className)}
    >
      <p className="text-caption text-ink-secondary">{message}</p>
      <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
        다시 시도
      </Button>
    </div>
  );
}
