import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

/** jsdom에 없는 브라우저 기능. 목록 끝 감지는 테스트가 직접 일으킨다. */
export const intersectionCallbacks = new Set<IntersectionObserverCallback>();

vi.stubGlobal(
  'IntersectionObserver',
  class {
    readonly callback: IntersectionObserverCallback;
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback;
      intersectionCallbacks.add(callback);
    }
    observe() {}
    disconnect() {
      intersectionCallbacks.delete(this.callback);
    }
  },
);
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
Element.prototype.hasPointerCapture = () => false;

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.restoreAllMocks();
});
