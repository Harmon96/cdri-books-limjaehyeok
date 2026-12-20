import { Skeleton } from '@/shared/ui/Skeleton';

interface BookListSkeletonProps {
  count?: number;
}

/** 실제 행과 같은 치수라 결과로 바뀔 때 화면이 밀리지 않는다. 빠른 응답에서는 보이지 않는다. */
export function BookListSkeleton({ count = 10 }: BookListSkeletonProps) {
  return (
    <div className="animate-appear [animation-delay:150ms]" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="grid grid-cols-[64px_1fr] gap-x-4 border-b border-line py-4 desktop:flex desktop:h-[100px] desktop:items-center desktop:gap-0 desktop:px-4 desktop:py-0"
        >
          <Skeleton className="h-[91px] w-16 rounded-none desktop:ml-8 desktop:h-[68px] desktop:w-12" />
          <div className="flex flex-col gap-2 desktop:ml-12 desktop:flex-1 desktop:flex-row desktop:items-center desktop:gap-4">
            <Skeleton className="h-[18px] w-3/5 desktop:w-40" />
            <Skeleton className="h-3.5 w-2/5 desktop:w-20" />
            <Skeleton className="h-[18px] w-20 desktop:mr-14 desktop:ml-auto desktop:w-[76px]" />
          </div>
          <div className="col-span-2 mt-4 grid grid-cols-2 gap-2 desktop:mt-0 desktop:flex">
            <Skeleton className="h-12 desktop:w-[115px]" />
            <Skeleton className="h-12 desktop:w-[115px]" />
          </div>
        </div>
      ))}
    </div>
  );
}
