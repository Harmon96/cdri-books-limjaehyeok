import type { Book } from '@/features/book';
import type { KakaoBook, KakaoBookSearchResponse } from '@/features/search/api/kakaoBook.types';

export function createKakaoBook(overrides: Partial<KakaoBook> = {}): KakaoBook {
  return {
    title: '노르웨이의 숲',
    contents: '책 소개입니다.',
    url: 'https://search.daum.net/search?w=bookpage&bookId=1',
    isbn: '8937434482 9788937434488',
    authors: ['무라카미 하루키'],
    price: 16000,
    sale_price: 14400,
    thumbnail: '',
    ...overrides,
  };
}

export function createKakaoResponse(
  documents: KakaoBook[],
  meta: Partial<KakaoBookSearchResponse['meta']> = {},
): KakaoBookSearchResponse {
  return {
    meta: {
      total_count: documents.length,
      pageable_count: documents.length,
      is_end: true,
      ...meta,
    },
    documents,
  };
}

export function createBook(overrides: Partial<Book> = {}): Book {
  return {
    id: '9788937434488',
    title: '노르웨이의 숲',
    authors: ['무라카미 하루키'],
    description: '책 소개입니다.',
    coverUrl: null,
    detailUrl: 'https://search.daum.net/search?w=bookpage&bookId=1',
    price: 16000,
    discountPrice: 14400,
    ...overrides,
  };
}
