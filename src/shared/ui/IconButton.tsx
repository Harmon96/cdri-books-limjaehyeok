import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'aria-label'> {
  /** 아이콘만 보이므로 이름이 반드시 필요하다. */
  label: string;
}

/** 보이는 크기는 24px로 두고 누르는 영역만 넓힌다. 모바일에서는 44px이 된다. */
export function IconButton({ label, className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'relative grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-(--duration-fast) after:absolute after:-inset-2.5 desktop:after:-inset-1.5',
        className,
      )}
      {...props}
    />
  );
}
