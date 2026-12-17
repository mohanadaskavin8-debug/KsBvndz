import { useLayoutEffect, useRef } from 'react';
import { gsap } from '@/lib/scroll';

const WORD = 'KSBVNDZ'.split('');

/** The one orchestrated moment: the name goes from a whisper to full volume. */
export function Intro({ onComplete }: { onComplete: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const done = useRef(onComplete);
  done.current = onComplete;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const letters = gsap.utils.toArray<HTMLElement>('[data-letter]');
      const tl = gsap.timeline({ onComplete: () => done.current() });
      tl.fromTo(
        letters,
        { yPercent: 60, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05 },
        0.15,
      )
        .to(letters, { '--w': 125, '--g': 860, duration: 0.9, ease: 'expo.inOut', stagger: 0.06 }, 0.75)
        .to('[data-hum]', { scaleX: 1, duration: 1.2, ease: 'expo.inOut' }, 0.7)
        .to('[data-hum]', { opacity: 0, duration: 0.3 }, 1.9)
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.95, ease: 'expo.inOut' }, 2.05)
        .to('[data-word]', { yPercent: -40, opacity: 0, duration: 0.7, ease: 'power3.in' }, 2.0);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-soot"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      aria-hidden="true"
    >
      <div data-word className="flex flex-col items-center">
        <div className="display flex text-bone text-[15vw] leading-none md:text-[13vw]">
          {WORD.map((ch, i) => (
            <span
              key={i}
              data-letter
              className="inline-block"
              style={
                {
                  '--w': 62,
                  '--g': 100,
                  fontVariationSettings: "'wdth' var(--w)",
                  fontWeight: 'var(--g)',
                } as React.CSSProperties
              }
            >
              {ch}
            </span>
          ))}
        </div>
        <span data-hum className="mt-6 block h-px w-[min(320px,60vw)] origin-left scale-x-0 bg-signal" />
      </div>
    </div>
  );
}
