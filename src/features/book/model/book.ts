/** 화면이 사용하는 책. 외부 API의 필드 이름과 값 규칙은 여기까지 들어오지 않는다. */
export interface Book {
  id: string;
  title: string;
  authors: string[];
  description: string;
  coverUrl: string | null;
  detailUrl: string;
  price: number;
  /** 할인 중일 때만 값이 있다. */
  discountPrice: number | null;
}

export function isBook(value: unknown): value is Book {
  if (typeof value !== 'object' || value === null) return false;
  const book = value as Partial<Record<keyof Book, unknown>>;

  return (
    typeof book.id === 'string' &&
    typeof book.title === 'string' &&
    Array.isArray(book.authors) &&
    book.authors.every((author) => typeof author === 'string') &&
    typeof book.description === 'string' &&
    (book.coverUrl === null || typeof book.coverUrl === 'string') &&
    typeof book.detailUrl === 'string' &&
    typeof book.price === 'number' &&
    (book.discountPrice === null || typeof book.discountPrice === 'number')
  );
}
