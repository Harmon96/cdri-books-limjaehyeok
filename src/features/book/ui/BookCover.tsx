import { useState } from 'react';

import { cn } from '@/shared/lib/cn';

import { getLargeCoverUrl } from '../model/coverUrl';
import { CoverPlaceholder } from './CoverPlaceholder';

interface BookCoverProps {
  url: string | null;
  /** 한 번 펼친 뒤에는 큰 표지를 계속 유지한다. */
  needsLarge: boolean;
}

const imageClass = 'absolute inset-0 size-full object-cover [overflow-clip-margin:unset]';

export function BookCover({ url, needsLarge }: BookCoverProps) {
  const [hasFailed, setHasFailed] = useState(false);
  const [isLargeLoaded, setIsLargeLoaded] = useState(false);

  if (!url || hasFailed) return <CoverPlaceholder />;

  const largeUrl = needsLarge ? getLargeCoverUrl(url) : null;

  return (
    <>
      <img
        src={url}
        alt=""
        loading="lazy"
        decoding="async"
        className={cn(imageClass, 'bg-surface-muted')}
        onError={() => setHasFailed(true)}
      />
      {largeUrl && (
        <img
          src={largeUrl}
          alt=""
          decoding="async"
          className={cn(
            imageClass,
            'transition-opacity duration-(--duration-base)',
            isLargeLoaded ? 'opacity-100' : 'opacity-0',
          )}
          onLoad={() => setIsLargeLoaded(true)}
        />
      )}
    </>
  );
}
