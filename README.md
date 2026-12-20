# CERTICOS BOOKS

CDRI 프론트엔드 사전과제로 만든 도서 검색 사이트입니다. 카카오 책 검색 API로 전체 검색과 제목·저자·출판사 검색을 할 수 있고, 관심 있는 책을 찜해 둘 수 있습니다.

[배포 데모](https://cdri-books-limjaehyeok.vercel.app/) · [어린 왕자 검색 결과](https://cdri-books-limjaehyeok.vercel.app/?q=%EC%96%B4%EB%A6%B0+%EC%99%95%EC%9E%90) · [디자인 시스템](https://cdri-books-limjaehyeok.vercel.app/ui)

## 강조하고 싶은 기능

### 목록에서 그대로 펼쳐지는 책 상세

검색 결과에서 **상세보기**를 누르면 작은 표지가 그 자리에서 커지고 책 소개와 가격이 펼쳐집니다. 닫힌 행과 펼친 행에 같은 표지와 버튼을 써서 중간에 다시 눌러도 움직임이 이어집니다. 큰 표지는 처음 펼칠 때 불러옵니다. [책 목록 컴포넌트](src/features/book/ui/BookListItem.tsx)

### 하트는 바로 바뀌고, 실수는 되돌릴 수 있습니다

하트를 누르면 화면부터 바꾸고 저장은 누른 순서대로 처리합니다. 여러 권을 연달아 눌렀을 때 저장에 실패한 책만 되돌립니다. **내가 찜한 책**에서 찜을 해제한 뒤 **실행 취소**를 누르면 책이 원래 순서로 돌아옵니다. [찜과 실행 취소 코드](src/features/wishlist/hooks/useToggleWish.ts)

### 검색과 찜 화면이 같은 책 목록을 씁니다

책 목록에 표시할 찜 버튼은 각 페이지에서 넘깁니다. Figma의 색과 글자 크기, 움직임에 쓰는 시간은 토큰으로 정리했습니다. 디자인 시스템 페이지에서 버튼과 책 목록을 비롯해 로딩, 빈 결과, 오류 상태도 볼 수 있습니다. [디자인 토큰](src/styles/tokens.css)

## 코드 구성

- `app`과 `pages`에서 라우트와 화면을 조립합니다. 책·검색·찜 로직은 `features`에, 공용 UI는 `shared`에 둡니다.
- 전체 검색과 상세 검색은 URL의 `q`, `target`으로 관리합니다. 새로고침하거나 뒤로 가면 URL에 담긴 조건으로 검색합니다. 결과는 10권씩 불러오고 다음 요청에 실패하면 기존 목록을 둔 채 다시 시도할 수 있습니다. [검색 조건](src/features/search/model/searchCondition.ts)
- 브라우저는 `/api/books`를 호출합니다. 로컬에서는 Vite 프록시가, 배포 환경에서는 Vercel 함수가 카카오 요청에 키를 붙입니다. 찜 목록과 최근 검색어는 브라우저에 저장합니다. [도서 검색 API](api/books.ts)

React, TypeScript, Vite를 사용했습니다. 라우팅은 React Router, 조회와 찜 상태는 TanStack Query로 관리합니다. 화면에는 Tailwind CSS, Radix UI, Motion을 사용했습니다.

## 로컬 실행

Node.js 22.12 이상에서 실행합니다.

```bash
npm ci
cp .env.example .env
```

`.env`의 `KAKAO_REST_API_KEY`에 카카오 REST API 키를 넣고 `npm run dev`를 실행합니다. 기본 주소는 `http://localhost:5173`입니다. [카카오 앱 키 안내](https://developers.kakao.com/docs/ko/app-setting/app)

`npm test`로 검색 조건, 무한 스크롤과 재시도, 찜 실행 취소, 도서 API 응답을 확인할 수 있습니다. `npm run lint`는 코드 검사, `npm run build`는 타입 검사와 배포 빌드를 실행합니다.

## AI 사용

시안을 유지하면서 상세보기의 움직임, 무한 스크롤, 찜 실행 취소를 챙기기로 먼저 정했습니다. Claude Code를 기획 정리와 초기 구현에 썼고, Codex를 버그 수정, 회귀 테스트, 배포 화면 확인에 활용했습니다.
