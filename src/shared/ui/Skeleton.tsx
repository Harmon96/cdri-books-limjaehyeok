import { cn } from '@/shared/lib/cn';

interface SkeletonProps {
  /** 실제 콘텐츠와 같은 크기를 지정한다. */
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <span aria-hidden className={cn('block skeleton-wave rounded-control', className)} />;
}
