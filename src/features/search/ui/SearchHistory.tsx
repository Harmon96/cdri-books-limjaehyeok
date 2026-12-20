import { IconButton } from '@/shared/ui/IconButton';
import { CloseIcon } from '@/shared/ui/icons';

interface SearchHistoryProps {
  history: string[];
  onSelect: (query: string) => void;
  onRemove: (query: string) => void;
}

export function SearchHistory({ history, onSelect, onRemove }: SearchHistoryProps) {
  return (
    <ul aria-label="최근 검색어" className="pt-1.5 pb-4">
      {history.map((query) => (
        <li
          key={query}
          className="flex h-11 items-center pr-[27px] transition-colors duration-(--duration-fast) hover:bg-surface-strong desktop:h-10"
        >
          <button
            type="button"
            data-history-item
            className="h-full min-w-0 flex-1 truncate pl-[51px] text-left text-caption text-ink-subtle hover:text-ink focus-visible:-outline-offset-2"
            onClick={() => onSelect(query)}
          >
            {query}
          </button>
          <IconButton
            label={`최근 검색어 ${query} 삭제`}
            className="text-icon"
            onClick={() => onRemove(query)}
          >
            <CloseIcon className="size-5" />
          </IconButton>
        </li>
      ))}
    </ul>
  );
}
