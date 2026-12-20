import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center rounded-control whitespace-nowrap transition-[background-color,border-color,color,scale] duration-(--duration-fast) active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-action text-on-action hover:bg-action-strong',
        secondary: 'bg-surface-muted text-ink-secondary hover:bg-surface-strong',
        outline:
          'border border-ink-subtle text-ink-subtle hover:border-ink-secondary hover:text-ink-secondary aria-pressed:border-action aria-pressed:text-action',
      },
      size: {
        sm: 'h-[35px] px-[9px] text-body-2',
        md: 'h-12 px-5 text-caption',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** 링크처럼 다른 요소에 버튼 모양만 입힐 때 쓴다. */
  asChild?: boolean;
}

export function Button({
  variant,
  size,
  asChild = false,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  const classNames = cn(buttonVariants({ variant, size }), className);

  if (asChild) return <Slot.Root className={classNames} {...props} />;
  return <button type={type} className={classNames} {...props} />;
}
