import { Select as SelectPrimitive } from 'radix-ui';

import { cn } from '@/shared/lib/cn';

import { ChevronDownIcon } from './icons';

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onValueChange: (value: T) => void;
  className?: string;
}

/**
 * shadcn/ui Select 구조를 이 앱의 쓰임에 맞춰 한 컴포넌트로 줄인 것.
 * 시안대로 펼친 목록에는 현재 값을 뺀 나머지만 보여 준다.
 */
export function Select<T extends string>({
  label,
  value,
  options,
  onValueChange,
  className,
}: SelectProps<T>) {
  const selected = options.find((option) => option.value === value);

  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={(next) => {
        const option = options.find((candidate) => candidate.value === next);
        if (option) onValueChange(option.value);
      }}
    >
      <SelectPrimitive.Trigger
        aria-label={label}
        className={cn(
          'group flex h-9 items-center justify-between border-b border-line px-2 text-body-2 font-bold transition-colors duration-(--duration-fast) hover:border-icon-muted data-[state=open]:border-action',
          className,
        )}
      >
        <SelectPrimitive.Value>{selected?.label}</SelectPrimitive.Value>
        <ChevronDownIcon className="size-3.5 text-icon-muted transition-transform duration-(--duration-base) group-data-[state=open]:rotate-180" />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={5}
          className="z-40 w-(--radix-select-trigger-width) origin-top animate-pop-in bg-surface shadow-menu"
        >
          <SelectPrimitive.Viewport>
            {options
              .filter((option) => option.value !== value)
              .map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className="flex h-[30px] cursor-pointer items-center px-2 text-body-2 text-ink-subtle outline-hidden select-none data-[highlighted]:bg-surface-muted data-[highlighted]:text-ink"
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
