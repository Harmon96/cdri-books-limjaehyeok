import type { CSSProperties } from 'react';

import type { Book } from '@/features/book';

import { getBookSpine } from '../model/bookSpine';
import styles from './BookSpine.module.css';

/** 표지 왼쪽 가장자리를 책등까지 이어 붙여 앞표지와 같은 색으로 보이게 한다. */
export function BookSpine({ book }: { book: Book }) {
  const spine = getBookSpine(book);
  const style: CSSProperties & Record<`--${string}`, string | number> = {
    '--spine-height': spine.height,
    '--spine-binding': spine.binding,
    '--spine-cover': book.coverUrl ? `url(${JSON.stringify(book.coverUrl)})` : 'none',
    '--title-length': spine.titleLength,
  };
  const design = spine.design === 'picture' && !book.coverUrl ? 'ruled' : spine.design;

  const lettering = (
    <>
      <span className={styles.title}>
        {spine.titleLines.map((line, index) => (
          <span key={index} className={styles.line}>
            {line}
          </span>
        ))}
      </span>
      {spine.author && <span className={styles.author}>{spine.author}</span>}
    </>
  );

  return (
    <span
      className={styles.spine}
      data-spine
      data-design={design}
      data-author={!!spine.author}
      data-lines={spine.titleLines.length}
      aria-hidden="true"
      style={style}
    >
      <span className={styles.halo}>{lettering}</span>
      <span className={styles.print}>{lettering}</span>
      {design === 'picture' && <span className={styles.picture} />}
      {design === 'ruled' && <span className={styles.rules} />}
    </span>
  );
}
