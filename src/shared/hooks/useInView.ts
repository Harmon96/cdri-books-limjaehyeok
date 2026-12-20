import { useEffect, useState, type RefObject } from 'react';

/** 요소가 화면 가까이 들어왔는지 알려 준다. */
export function useInView(ref: RefObject<Element | null>, rootMargin = '0px') {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => setIsInView(entries.at(-1)?.isIntersecting ?? false),
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return isInView;
}
