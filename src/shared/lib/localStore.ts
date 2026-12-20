/**
 * localStorage의 JSON을 검사해서 읽는다.
 * 저장소가 차단됐거나 값이 깨졌으면 앱을 멈추지 않고 null을 돌려준다.
 */
export function readLocal<T>(key: string, isValid: (value: unknown) => value is T): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    const value: unknown = JSON.parse(raw);
    return isValid(value) ? value : null;
  } catch {
    return null;
  }
}

/** 용량 초과나 저장 차단은 그대로 던진다. 되돌릴지 무시할지는 호출하는 쪽이 정한다. */
export function writeLocal(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

/** 다른 탭에서 값이 바뀌면 알린다. */
export function subscribeLocal(key: string, onChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) onChange();
  };
  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}
