# CERTICOS BOOKS

CDRI 프론트엔드 사전과제로 만든 도서 검색 사이트입니다.

[배포 데모](https://cdri-books-limjaehyeok.vercel.app/) · [검색 결과 예시](https://cdri-books-limjaehyeok.vercel.app/?q=%EC%96%B4%EB%A6%B0+%EC%99%95%EC%9E%90) · [디자인 시스템](https://cdri-books-limjaehyeok.vercel.app/ui)

![찜한 책이 꽂힌 원목 책장과 선택한 책의 상세 정보](docs/bookshelf.jpg)

## 프로젝트 개요

카카오 책 검색 API로 책을 찾고, 관심 있는 책을 찜해서 나만의 책장에 정리할 수 있습니다.

| 화면                  | 기능                                                                         |
| --------------------- | ---------------------------------------------------------------------------- |
| 도서 검색             | 전체 검색, 제목·저자명·출판사 상세 검색, 최근 검색어 8개, 10권씩 무한 스크롤 |
| 내가 찜한 책          | 찜 목록, 찜 해제와 실행 취소, 책장 보기                                      |
| 디자인 시스템 (`/ui`) | 색·글자 토큰, 공용 컴포넌트, 로딩·빈 결과·오류 상태                          |

## 실행 방법 및 환경 설정

Node.js 22.12 이상이 필요합니다.

```bash
git clone https://github.com/Harmon96/cdri-books-limjaehyeok.git
cd cdri-books-limjaehyeok
npm ci
cp .env.example .env
```

`.env`에 카카오 REST API 키를 넣습니다. 메일로 보내 드린 `.env`가 있다면 그 파일을 프로젝트 루트에 두시면 됩니다.

```text
KAKAO_REST_API_KEY=발급받은_REST_API_키
```

```bash
npm run dev    # http://localhost:5173
```

| 명령어          | 내용                            |
| --------------- | ------------------------------- |
| `npm test`      | 단위·통합 테스트                |
| `npm run lint`  | ESLint와 폴더 간 의존 방향 검사 |
| `npm run build` | 타입 검사와 배포 빌드           |

## 폴더 구조 및 주요 코드

```text
api/books.ts      배포 환경에서 카카오 API를 호출하는 Vercel 함수
src/
├─ app/           라우트, Provider, 공통 레이아웃
├─ pages/         검색, 찜, 디자인 시스템 화면
├─ features/
│  ├─ book/       책 타입, 표지, 책 목록
│  ├─ search/     검색 조건, API 호출, 최근 검색어
│  └─ wishlist/   찜 저장, 실행 취소, 책장
├─ shared/        버튼·팝오버·토스트 등 공용 UI와 유틸
└─ styles/        디자인 토큰과 전역 스타일
```

기능별로 폴더를 나누고, 그 안은 필요한 만큼 `api`, `model`, `hooks`, `ui`로 나눴습니다. `search`와 `wishlist`는 서로 모르게 두고 `pages`에서 조립합니다. 이 규칙은 ESLint로 검사합니다.

| 코드                                                               | 역할                                                                                                                 |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| [searchCondition.ts](src/features/search/model/searchCondition.ts) | 검색 조건을 URL로 관리합니다. 새로고침과 뒤로 가기에도 조건이 남고, 전체 검색과 상세 검색은 둘 중 하나만 적용됩니다. |
| [BookListItem.tsx](src/features/book/ui/BookListItem.tsx)          | 검색과 찜 화면이 같이 쓰는 책 한 줄입니다. 찜 버튼은 페이지에서 넘겨받습니다.                                        |
| [useToggleWish.ts](src/features/wishlist/hooks/useToggleWish.ts)   | 찜하기, 실패한 책만 되돌리기, 실행 취소를 처리합니다.                                                                |
| [bookshelf.ts](src/features/wishlist/model/bookshelf.ts)           | 책장의 칸 배치와 자리 교환 규칙입니다.                                                                               |
| [api/books.ts](api/books.ts)                                       | 서버에서 카카오 API 키를 붙입니다. 로컬에서는 Vite 프록시가 같은 일을 해서 브라우저에 키가 노출되지 않습니다.        |

## 라이브러리 선택 이유

| 라이브러리                        | 선택 이유                                                                                                        |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| React, TypeScript, TanStack Query | 과제 필수 스택입니다. TanStack Query는 무한 스크롤과 찜하기의 Optimistic Update에도 사용했습니다.                |
| Vite                              | 화면 수가 적은 사이트라 가볍게 시작할 수 있고, 프록시로 API 키를 숨기기도 쉬웠습니다.                            |
| React Router                      | 검색 조건을 URL에 담으려고 사용했습니다.                                                                         |
| Tailwind CSS, cva                 | Figma의 색과 글자 크기를 토큰으로 등록하고, 버튼처럼 모양이 여러 개인 컴포넌트를 한곳에서 관리하려고 골랐습니다. |
| Radix UI                          | 팝오버, 셀렉트, 다이얼로그의 포커스와 키보드 동작을 맡기고 디자인은 Figma에 맞췄습니다.                          |
| Motion                            | 찜 목록에서 사라지는 책과 토스트, 책장의 움직임에 사용했습니다.                                                  |
| Vitest, Testing Library           | 검색부터 찜, 실행 취소까지 사용자가 누르는 순서대로 확인하려고 골랐습니다.                                       |

## 강조하고 싶은 기능

### 1. 직접 꾸미는 나만의 책장

만들고 싶던 프로젝트의 기능인, 찜한 책을 책장에서 직접 볼 수 있는 기능을 넣었습니다. **내가 찜한 책 → 책장 보기**에서 확인할 수 있습니다.

찜한 책이 원목 책장에 꽂히고, 책을 누르면 오른쪽에 상세 정보가 나옵니다. 책을 끌어서 원하는 자리로 옮길 수 있고 배치는 새로고침해도 남습니다. 모바일에서는 책을 길게 눌러 옮기고, 키보드로도 옮길 수 있습니다.

실제 책장처럼 보이도록 표지 왼쪽 가장자리를 책등까지 이어서 책마다 색이 다릅니다. 두께는 정가로 어림했습니다. [책등](src/features/wishlist/ui/BookSpine.tsx) · [드래그](src/features/wishlist/ui/useBookshelfDrag.ts)

### 2. Optimistic UI를 적용한 찜하기

찜하기 하나에 로딩을 보여주는 게 어색해서 Optimistic UI를 적용했습니다. 하트를 먼저 바꾸고 저장은 뒤에서 처리합니다. TanStack Query의 `useMutation`으로 만들었습니다. [찜하기 코드](src/features/wishlist/hooks/useToggleWish.ts)

- **연속 클릭:** 빠르게 여러 번 눌러도 누른 순서대로 저장합니다.
- **저장 실패:** 여러 권을 찜하다가 한 권만 실패하면 그 책만 되돌립니다.
- **실행 취소:** 찜을 해제하면 토스트에서 되돌릴 수 있고, 책은 원래 자리로 돌아옵니다.

예전에 [찜하기에 Optimistic UI를 적용한 글](https://velog.io/@harmon/찜하기에-Optimistic-UI-적용하기)을 쓴 적이 있는데, 그때는 요청이 끝날 때까지 다시 눌러도 무시했습니다. 이번에는 연속 클릭까지 처리했습니다.

### 3. 화면이 함께 쓰는 디자인 시스템

Figma의 색, 글자 크기와 움직임 시간을 [디자인 토큰](src/styles/tokens.css)으로 정리하고 두 화면에서 같은 컴포넌트를 사용했습니다. [디자인 시스템 페이지](https://cdri-books-limjaehyeok.vercel.app/ui)에서 버튼, 책 목록과 로딩·오류 상태를 한 번에 볼 수 있습니다.

## AI 활용

기능 범위와 디자인 방향은 직접 정했습니다. Claude Code는 기획 정리와 구현에, Codex는 버그 수정과 테스트, 책장 초안에 사용했습니다. 책장의 나뭇결 이미지도 AI로 만들었습니다.
