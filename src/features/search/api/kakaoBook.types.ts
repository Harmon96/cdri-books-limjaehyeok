/** Kakao 책 검색 응답 중 이 앱이 쓰는 필드 */
export interface KakaoBook {
  title: string;
  contents: string;
  url: string;
  /** ISBN10과 ISBN13이 모두 있으면 공백으로 구분된다. */
  isbn: string;
  authors: string[];
  price: number;
  sale_price: number;
  thumbnail: string;
}

export interface KakaoBookSearchResponse {
  meta: {
    total_count: number;
    pageable_count: number;
    is_end: boolean;
  };
  documents: KakaoBook[];
}
