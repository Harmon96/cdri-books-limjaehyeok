import { useState, type SyntheticEvent } from 'react';

import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { CloseIcon } from '@/shared/ui/icons';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/shared/ui/Popover';
import { Select } from '@/shared/ui/Select';

import { SEARCH_TARGETS, type SearchCondition, type SearchTarget } from '../model/searchCondition';
import { isComposing } from './isComposing';

type DetailCondition = Extract<SearchCondition, { mode: 'detail' }>;

interface DetailSearchPopoverProps {
  /** 실행된 상세 검색 조건. 전체 검색 중이면 null이다. */
  condition: DetailCondition | null;
  locationKey: string;
  onSearch: (condition: DetailCondition) => void;
}

export function DetailSearchPopover({
  condition,
  locationKey,
  onSearch,
}: DetailSearchPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="w-[72px]" aria-pressed={condition !== null}>
          상세검색
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="상세 검색" className="h-40 w-[min(360px,calc(100vw-32px))]">
        {/* 닫힐 때 사라지므로 다시 열면 실행된 조건에서 시작한다. */}
        <DetailSearchForm
          condition={condition}
          locationKey={locationKey}
          onSubmit={(next) => {
            setIsOpen(false);
            onSearch(next);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

interface DetailSearchFormProps {
  condition: DetailCondition | null;
  locationKey: string;
  onSubmit: (condition: DetailCondition) => void;
}

function DetailSearchForm({ condition, locationKey, onSubmit }: DetailSearchFormProps) {
  const savedTarget = condition?.target ?? 'title';
  const savedQuery = condition?.query ?? '';
  const [target, setTarget] = useState<SearchTarget>(savedTarget);
  const [query, setQuery] = useState(savedQuery);
  const [syncedLocationKey, setSyncedLocationKey] = useState(locationKey);

  if (locationKey !== syncedLocationKey) {
    setSyncedLocationKey(locationKey);
    setTarget(savedTarget);
    setQuery(savedQuery);
  }

  const trimmed = query.trim();

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault();
    if (trimmed) onSubmit({ mode: 'detail', target, query: trimmed });
  };

  return (
    <form className="px-6 pt-9" onSubmit={handleSubmit}>
      <div className="flex gap-1">
        <Select
          label="검색 조건"
          className="w-[100px]"
          value={target}
          options={SEARCH_TARGETS}
          onValueChange={setTarget}
        />
        <input
          autoFocus
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="상세 검색어"
          placeholder="검색어 입력"
          value={query}
          className="h-9 min-w-0 flex-1 border-b border-action px-2.5 text-caption outline-hidden placeholder:text-ink-subtle desktop:text-body-2"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && isComposing(event.nativeEvent)) event.preventDefault();
          }}
        />
      </div>
      <Button type="submit" className="mt-4 h-9 w-full text-body-2">
        검색하기
      </Button>
      <PopoverClose asChild>
        <IconButton label="상세 검색 닫기" className="absolute top-2 right-2 text-icon-muted">
          <CloseIcon className="size-5" />
        </IconButton>
      </PopoverClose>
    </form>
  );
}
