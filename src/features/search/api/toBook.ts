import type { Book } from '@/features/book';

import type { KakaoBook } from './kakaoBook.types';

/** 개정판끼리 겹치지 않는 ISBN13을 먼저 쓰고, ISBN이 없으면 상세 주소로 구분한다. */
function getBookId({ isbn, url }: KakaoBook): string {
  const codes = isbn.split(' ').filter(Boolean);
  return codes.find((code) => code.length === 13) ?? codes[0] ?? url;
}

/** API는 할인가가 없을 때의 값을 문서로 정해 두지 않았다. 정가보다 싼 값만 할인가로 본다. */
function getDiscountPrice({ price, sale_price: salePrice }: KakaoBook): number | null {
  return salePrice > 0 && salePrice < price ? salePrice : null;
}

export function toBook(kakaoBook: KakaoBook): Book {
  return {
    id: getBookId(kakaoBook),
    title: kakaoBook.title,
    authors: kakaoBook.authors.filter(Boolean),
    description: kakaoBook.contents.trim(),
    coverUrl: kakaoBook.thumbnail || null,
    detailUrl: kakaoBook.url,
    price: kakaoBook.price,
    discountPrice: getDiscountPrice(kakaoBook),
  };
}
