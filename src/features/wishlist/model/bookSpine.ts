import type { Book } from '@/features/book';

export const EMPTY_SLOT_THICKNESS = 25;
const MIN_THICKNESS = 16;
const MAX_THICKNESS = 40;

/** 문고판부터 크라운판까지, 책장에서 보이는 높이 비율 */
const HEIGHTS = [0.8, 0.86, 0.9, 0.94, 1] as const;
const DESIGNS = ['plain', 'picture', 'ruled'] as const;
/** 표지가 없거나 불러오지 못한 책의 제본 색 */
const BINDINGS = ['#754c3c', '#a9793f', '#4d5547', '#cab596', '#2f3b4c', '#7a2f2f', '#e4dccb'];

/** 한 줄에 새길 수 있는 길이와, 두 줄을 나란히 둘 수 있는 두께 */
const LINE_LENGTH = 10;
const TWO_LINE_THICKNESS = 26;

export interface BookSpine {
  /** 두꺼운 책의 긴 제목은 두 줄로 나눈다. */
  titleLines: string[];
  /** 가장 긴 줄의 길이(한글 한 자가 1). 글자 크기를 책등에 맞추는 데 쓴다. */
  titleLength: number;
  /** 제목이 짧아 자리가 남을 때만 새긴다. */
  author: string | null;
  thickness: number;
  height: number;
  design: (typeof DESIGNS)[number];
  binding: string;
}

const pick = <T>(values: readonly T[], seed: number) => values[seed % values.length] as T;

function getSeed(text: string) {
  return Array.from(text).reduce((seed, char) => (seed * 31 + char.charCodeAt(0)) % 1_000_003, 7);
}

/** 책등에는 괄호 속 판본 정보와 부제를 빼고 제목만 새긴다. */
function getSpineTitle(title: string) {
  const main = title
    .replace(/\s*\([^()]*\)\s*/g, ' ')
    .split(/:\s/)[0]
    ?.trim();
  return main || title;
}

const getLength = (text: string) =>
  Array.from(text).reduce((length, char) => length + (char.charCodeAt(0) < 0x250 ? 0.6 : 1), 0);

/** 단어 중간에서 끊기지 않게 두 줄의 길이를 맞추고, 넘치는 뒷부분은 줄인다. */
function splitTitle(title: string): string[] {
  const words = title.split(/\s+/);
  let isTrimmed = false;
  while (words.length > 2 && getLength(words.join(' ')) > LINE_LENGTH * 2) {
    words.pop();
    isTrimmed = true;
  }
  if (words.length < 2) return [title];

  const breaks = words.slice(1).map((_, index) => {
    const lines = [words.slice(0, index + 1).join(' '), words.slice(index + 1).join(' ')];
    return { lines, length: Math.max(...lines.map(getLength)) };
  });
  const { lines } = breaks.reduce((best, next) => (next.length < best.length ? next : best));
  return isTrimmed ? [lines[0]!, `${lines[1]}…`] : lines;
}

/** 외국 저자는 책등처럼 성만 남긴다. */
function getSpineAuthor(authors: string[]) {
  const name = authors[0]?.split(' ').at(-1);
  return name && getLength(name) <= 5 ? name : null;
}

/** 같은 책은 어느 칸으로 옮겨도 같은 모습이 되도록 책 정보만으로 정한다. */
export function getBookSpine({ id, title, authors, price }: Book): BookSpine {
  const seed = getSeed(`${id}${title}`);
  // API에 쪽수가 없어, 쪽수와 함께 오르는 정가로 두께를 어림한다.
  const estimated = Math.round(15 + price / 1500 + ((seed % 7) - 3));
  const thickness = Math.min(MAX_THICKNESS, Math.max(MIN_THICKNESS, estimated));
  const spineTitle = getSpineTitle(title);
  const isLong = getLength(spineTitle) > LINE_LENGTH;
  const titleLines =
    isLong && thickness >= TWO_LINE_THICKNESS ? splitTitle(spineTitle) : [spineTitle];

  return {
    titleLines,
    titleLength: Math.max(...titleLines.map(getLength)),
    author: getLength(spineTitle) <= 5 ? getSpineAuthor(authors) : null,
    thickness,
    height: pick(HEIGHTS, Math.floor(seed / 7)),
    design: pick(DESIGNS, Math.floor(seed / 35)),
    binding: pick(BINDINGS, Math.floor(seed / 105)),
  };
}
