import { Skeleton } from './Skeleton';

interface ResultCountProps {
  label: string;
  /** 불러오는 중이면 null, 알 수 없으면 undefined */
  count: number | null | undefined;
}

export function ResultCount({ label, count }: ResultCountProps) {
  return (
    <p role="status" className="flex items-center gap-4 text-caption">
      <span>{label}</span>
      {count === null && <Skeleton className="h-4 w-12" />}
      {typeof count === 'number' && (
        <span>
          총 <span className="text-action">{count.toLocaleString('ko-KR')}</span>건
        </span>
      )}
    </p>
  );
}
