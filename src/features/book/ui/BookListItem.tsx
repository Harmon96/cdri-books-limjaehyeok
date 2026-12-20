import { memo, useId, useState, type ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';
import { formatPrice } from '@/shared/lib/formatPrice';
import { Button } from '@/shared/ui/Button';
import { ChevronDownIcon } from '@/shared/ui/icons';

import type { Book } from '../model/book';
import { BookCover } from './BookCover';
import styles from './BookListItem.module.css';

interface BookListItemProps {
  book: Book;
  /** 책은 찜을 모른다. 표지 위에 올릴 버튼을 화면에서 받는다. */
  renderWishButton?: (book: Book) => ReactNode;
  defaultOpen?: boolean;
}

function BookListItemComponent({ book, renderWishButton, defaultOpen = false }: BookListItemProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [hasOpened, setHasOpened] = useState(defaultOpen);
  const titleId = useId();
  const detailsId = useId();

  const hasDiscount = book.discountPrice !== null;

  const handleToggle = () => {
    setIsOpen((current) => !current);
    setHasOpened(true);
  };

  return (
    <article aria-labelledby={titleId} data-open={isOpen} className={styles.item}>
      <div className={styles.cover}>
        <div className={styles.coverImage}>
          <BookCover url={book.coverUrl} needsLarge={hasOpened} />
        </div>
        {renderWishButton && <div className={styles.wish}>{renderWishButton(book)}</div>}
      </div>

      <div className={styles.body}>
        <header className={styles.heading}>
          <h3 id={titleId} className={cn(styles.title, 'text-title-3')}>
            {book.title}
          </h3>
          {book.authors.length > 0 && (
            <p className={cn(styles.authors, 'text-body-2 text-ink-secondary')}>
              {book.authors.join(', ')}
            </p>
          )}
        </header>

        <div id={detailsId} className={styles.details}>
          <div className={styles.detailsInner}>
            <h4 className="pt-4 text-body-2 leading-[26px] font-bold">책 소개</h4>
            <p className="pt-3 pb-2 text-body-2 whitespace-pre-line desktop:pb-10 desktop:text-small">
              {book.description || '등록된 책 소개가 없습니다.'}
            </p>
          </div>
        </div>
      </div>

      <div className={styles.price}>
        {hasDiscount && (
          <div className={cn(styles.originalPrice, styles.onlyOpen, 'flex items-center gap-2')}>
            <span className="min-w-7 text-small whitespace-nowrap text-ink-subtle desktop:min-w-0">
              원가
            </span>
            <s className="text-title-3 font-[350] whitespace-nowrap">{formatPrice(book.price)}</s>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span
            className={cn(
              styles.priceLabel,
              styles.onlyOpen,
              'min-w-7 text-small whitespace-nowrap text-ink-subtle desktop:min-w-0',
            )}
          >
            {hasDiscount ? '할인가' : '원가'}
          </span>
          <strong className="text-title-3 whitespace-nowrap">
            {formatPrice(book.discountPrice ?? book.price)}
          </strong>
        </div>
      </div>

      <div className={styles.actions}>
        <Button asChild className={styles.buy}>
          <a
            href={book.detailUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${book.title} 구매하기 (새 탭)`}
          >
            구매하기
          </a>
        </Button>
        <Button
          variant="secondary"
          className={cn(styles.more, 'gap-1')}
          aria-expanded={isOpen}
          aria-controls={detailsId}
          aria-describedby={titleId}
          onClick={handleToggle}
        >
          상세보기
          <ChevronDownIcon className={cn(styles.chevron, 'size-4 text-icon-muted')} />
        </Button>
      </div>
    </article>
  );
}

export const BookListItem = memo(BookListItemComponent);
