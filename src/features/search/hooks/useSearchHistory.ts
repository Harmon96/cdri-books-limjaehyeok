import { useSyncExternalStore } from 'react';

import { readLocal, subscribeLocal, writeLocal } from '@/shared/lib/localStore';

import { addSearchHistory, removeSearchHistory } from '../model/searchHistory';

const STORAGE_KEY = 'cdri-books:search-history';

const isHistory = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const readHistory = () => readLocal(STORAGE_KEY, isHistory) ?? [];

const listeners = new Set<() => void>();
let snapshot: string[] | null = null;

const getSnapshot = () => (snapshot ??= readHistory());

function subscribe(listener: () => void) {
  listeners.add(listener);
  const unsubscribeLocal = subscribeLocal(STORAGE_KEY, () => {
    snapshot = readHistory();
    listener();
  });

  return () => {
    listeners.delete(listener);
    unsubscribeLocal();
    // 구독이 모두 끝나면 다음에 저장된 값부터 다시 읽는다.
    if (listeners.size === 0) snapshot = null;
  };
}

function updateHistory(next: string[]) {
  snapshot = next;
  try {
    writeLocal(STORAGE_KEY, next);
  } catch {
    // 기록을 저장하지 못해도 검색은 계속할 수 있다. 이번 방문 동안만 유지한다.
  }
  listeners.forEach((listener) => listener());
}

export function useSearchHistory() {
  const history = useSyncExternalStore(subscribe, getSnapshot);

  return {
    history,
    addHistory: (query: string) => updateHistory(addSearchHistory(getSnapshot(), query)),
    removeHistory: (query: string) => updateHistory(removeSearchHistory(getSnapshot(), query)),
  };
}
