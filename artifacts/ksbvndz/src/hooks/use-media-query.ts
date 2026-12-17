import { useEffect, useState } from 'react';

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** Large screens with a mouse, motion allowed: where scroll-driven set pieces run. */
export function useCinematic() {
  const wide = useMediaQuery('(min-width: 1024px)');
  const motionOk = useMediaQuery('(prefers-reduced-motion: no-preference)');
  return wide && motionOk;
}

export function useFinePointer() {
  return useMediaQuery('(hover: hover) and (pointer: fine)');
}
