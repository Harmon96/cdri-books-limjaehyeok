import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * 커스텀 토큰을 알려 주지 않으면 `text-caption`(크기)과 `text-action`(색)을
 * 같은 종류로 보고 하나를 지운다.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['title-1', 'title-2', 'title-3', 'body-1', 'body-2', 'caption', 'small'],
      radius: ['control', 'search'],
      shadow: ['popup', 'menu'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
