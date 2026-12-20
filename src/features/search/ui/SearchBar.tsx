import { useRef, useState, type FocusEvent, type KeyboardEvent, type SyntheticEvent } from 'react';

import { cn } from '@/shared/lib/cn';
import { SearchIcon } from '@/shared/ui/icons';

import { useSearchHistory } from '../hooks/useSearchHistory';
import { isComposing } from './isComposing';
import { SearchHistory } from './SearchHistory';

interface SearchBarProps {
  /** 실행된 전체 검색어. 상세 검색 중이면 빈 문자열이다. */
  query: string;
  /** 실행된 상세 검색의 URL 기록 키. */
  detailSearchKey?: string;
  onSearch: (query: string) => void;
}

export function SearchBar({ query, detailSearchKey, onSearch }: SearchBarProps) {
  const [draft, setDraft] = useState(query);
  const [syncedSearch, setSyncedSearch] = useState({ query, detailSearchKey });
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { history, addHistory, removeHistory } = useSearchHistory();

  // 같은 상세 조건을 다시 검색해도 전체 검색의 작성 중인 입력을 비운다.
  if (query !== syncedSearch.query || detailSearchKey !== syncedSearch.detailSearchKey) {
    setSyncedSearch({ query, detailSearchKey });
    setDraft(query);
  }

  const isHistoryVisible = isOpen && history.length > 0;

  const runSearch = (nextQuery: string) => {
    const trimmed = nextQuery.trim();
    if (!trimmed) return;
    addHistory(trimmed);
    setDraft(trimmed);
    setIsOpen(false);
    onSearch(trimmed);
  };

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault();
    runSearch(draft);
  };

  const handleBlur = (event: FocusEvent) => {
    if (!containerRef.current?.contains(event.relatedTarget)) setIsOpen(false);
  };

  const handleSelect = (nextQuery: string) => {
    runSearch(nextQuery);
    inputRef.current?.focus();
    setIsOpen(false);
  };

  const handleRemove = (target: string) => {
    removeHistory(target);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && isComposing(event.nativeEvent)) {
      event.preventDefault();
      return;
    }
    if (event.key === 'Escape') {
      inputRef.current?.focus();
      setIsOpen(false);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (isComposing(event.nativeEvent)) return;

    event.preventDefault();
    if (!isHistoryVisible) {
      setIsOpen(true);
      return;
    }
    const items = [
      inputRef.current,
      ...(containerRef.current?.querySelectorAll<HTMLElement>('[data-history-item]') ?? []),
    ];
    const currentIndex = items.findIndex((item) => item === document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    items.at((Math.max(currentIndex, 0) + step) % items.length)?.focus();
  };

  return (
    <div
      ref={containerRef}
      className="relative h-[50px] min-w-0 flex-1 desktop:max-w-[480px]"
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <div className="absolute inset-x-0 top-0 z-10 overflow-hidden rounded-search bg-surface-muted has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-action/60">
        <form
          role="search"
          className="flex h-[50px] items-center gap-[11px] px-2.5"
          onSubmit={handleSubmit}
        >
          <SearchIcon className="size-[30px] shrink-0 text-icon" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="도서 검색어"
            placeholder="검색어를 입력하세요"
            value={draft}
            className="h-full min-w-0 flex-1 bg-transparent pr-3 text-caption outline-hidden placeholder:text-ink-subtle [&::-webkit-search-cancel-button]:hidden"
            onChange={(event) => setDraft(event.target.value)}
            onFocus={() => setIsOpen(true)}
            onClick={() => setIsOpen(true)}
          />
        </form>
        <div
          inert={!isHistoryVisible}
          className={cn(
            'grid transition-[grid-template-rows] duration-(--duration-base) ease-(--ease-move)',
            isHistoryVisible ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <SearchHistory history={history} onSelect={handleSelect} onRemove={handleRemove} />
          </div>
        </div>
      </div>
    </div>
  );
}
