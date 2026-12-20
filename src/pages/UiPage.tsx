import type { ReactNode } from 'react';

import { BookList, BookListSkeleton, type Book } from '@/features/book';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { useToast } from '@/shared/ui/Toast';

const COLORS = [
  { name: 'action', className: 'bg-action', role: '주요 버튼, 강조 숫자, 현재 메뉴' },
  { name: 'like', className: 'bg-like', role: '찜한 하트' },
  { name: 'ink', className: 'bg-ink', role: '본문' },
  { name: 'ink-secondary', className: 'bg-ink-secondary', role: '저자, 보조 버튼, 안내 문구' },
  { name: 'ink-subtle', className: 'bg-ink-subtle', role: '입력 안내, 가격 이름' },
  { name: 'line', className: 'bg-line', role: '구분선' },
  { name: 'surface-muted', className: 'bg-surface-muted', role: '검색창, 보조 버튼, skeleton' },
];

const TYPOGRAPHY = [
  { name: 'title-1', className: 'text-title-1', spec: '24 / 700' },
  { name: 'title-2', className: 'text-title-2', spec: '22 / 700' },
  { name: 'title-3', className: 'text-title-3', spec: '18 / 700' },
  { name: 'body-1', className: 'text-body-1', spec: '20 / 500' },
  { name: 'caption', className: 'text-caption', spec: '16 / 500' },
  { name: 'body-2', className: 'text-body-2', spec: '14 / 500' },
  { name: 'small', className: 'text-small', spec: '10 / 500' },
];

const MOTIONS = [
  { name: 'fast', time: '120ms', role: '색 변화, 누름, 닫힘' },
  { name: 'base', time: '200ms', role: '팝업, 검색 기록, 토스트' },
  { name: 'slow', time: '320ms', role: '표지 확대와 상세 펼침, 하트, 목록 등장' },
];

const baseBook: Book = {
  id: 'ui-default',
  title: '노르웨이의 숲',
  authors: ['무라카미 하루키'],
  description: '상세보기를 누르면 같은 표지와 버튼이 펼친 자리로 이동합니다.',
  coverUrl: null,
  detailUrl: 'https://search.daum.net/search?w=book&q=노르웨이의 숲',
  price: 16000,
  discountPrice: 14400,
};

const BOOKS: Book[] = [
  baseBook,
  {
    ...baseBook,
    id: 'ui-no-discount',
    title: '할인하지 않는 책',
    description: '할인가가 없으면 원가만 보여 줍니다.',
    discountPrice: null,
  },
  {
    ...baseBook,
    id: 'ui-long',
    title: '제목이 아주 길어서 한 줄에 다 들어가지 않는 책은 이렇게 줄여서 보여 줍니다',
    authors: ['첫 번째 저자', '두 번째 저자', '세 번째 저자'],
    description: '펼치면 줄였던 제목과 저자를 모두 보여 줍니다.',
  },
  { ...baseBook, id: 'ui-no-description', title: '소개가 없는 책', authors: [], description: '' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pt-14">
      <h2 className="border-b border-line pb-3 text-title-3 text-ink-title">{title}</h2>
      <div className="pt-6">{children}</div>
    </section>
  );
}

/** 화면에서 쓰는 토큰과 컴포넌트를 상태별로 모은 페이지. 메뉴에는 노출하지 않는다. */
export default function UiPage() {
  const showToast = useToast();

  return (
    <div className="pt-6 desktop:pt-20">
      <title>UI | CERTICOS BOOKS</title>
      <h1 className="text-title-2 text-ink-title">UI</h1>

      <Section title="색">
        <ul className="grid gap-4 desktop:grid-cols-2">
          {COLORS.map(({ name, className, role }) => (
            <li key={name} className="flex items-center gap-4">
              <span className={`size-12 shrink-0 rounded-control ${className}`} />
              <span>
                <span className="block text-caption">{name}</span>
                <span className="block text-body-2 text-ink-secondary">{role}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="글자">
        <ul className="space-y-4">
          {TYPOGRAPHY.map(({ name, className, spec }) => (
            <li key={name} className="flex items-baseline justify-between gap-4">
              <span className={className}>도서 검색 {name}</span>
              <span className="text-body-2 text-ink-secondary">{spec}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="움직임">
        <ul className="space-y-3">
          {MOTIONS.map(({ name, time, role }) => (
            <li key={name} className="grid grid-cols-[48px_64px_1fr] text-body-2">
              <span className="font-bold">{name}</span>
              <span>{time}</span>
              <span className="text-ink-secondary">{role}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="버튼과 알림">
        <div className="flex flex-wrap items-center gap-3">
          <Button>primary</Button>
          <Button variant="secondary">secondary</Button>
          <Button variant="outline" size="sm">
            outline
          </Button>
          <Button variant="outline" size="sm" aria-pressed>
            pressed
          </Button>
          <Button disabled>disabled</Button>
          <Button
            variant="secondary"
            onClick={() =>
              showToast({
                message: '찜 목록에서 삭제했습니다.',
                action: { label: '실행 취소', onClick: () => undefined },
              })
            }
          >
            토스트 보기
          </Button>
        </div>
      </Section>

      <Section title="책 목록">
        <BookList label="책 목록 예시" books={BOOKS} />
      </Section>

      <Section title="불러오는 중">
        <BookListSkeleton count={2} />
      </Section>

      <Section title="결과 없음과 오류">
        <div className="grid gap-10 desktop:grid-cols-2">
          <EmptyState message="검색된 결과가 없습니다." />
          <ErrorState
            message="검색 결과를 불러오지 못했습니다."
            onRetry={() => undefined}
            className="justify-center"
          />
        </div>
      </Section>
    </div>
  );
}
