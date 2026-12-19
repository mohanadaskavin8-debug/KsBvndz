import { useLayoutEffect, useRef } from 'react';
import { MILESTONES } from '@/data/site';
import { gsap, ScrollTrigger } from '@/lib/scroll';
import { useCinematic } from '@/hooks/use-media-query';

/**
 * Desktop: the section pins and the years travel sideways. Each date is set
 * narrow and light, and opens up to full width as it crosses the middle of
 * the screen. Elsewhere it's a plain vertical list.
 */
export function Timeline() {
  const cinematic = useCinematic();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!cinematic) return;
    const sec = section.current;
    const row = track.current;
    if (!sec || !row) return;

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, row.scrollWidth - window.innerWidth);
      const move = gsap.to(row, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          pin: true,
          start: 'top top',
          end: () => `+=${distance()}`,
          // Lenis already smooths the scroll; a second delay here makes the track feel like it lags behind.
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });

      // Each date gets loud once as it comes in, rather than being re-set on every
      // frame of the scroll (changing a variable font's width re-lays-out the text).
      gsap.utils.toArray<HTMLElement>('[data-date]').forEach((el) => {
        gsap.fromTo(
          el,
          { '--wd': 62, fontWeight: 250 },
          {
            '--wd': 125,
            fontWeight: 860,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: el,
              containerAnimation: move,
              start: 'left 78%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
    }, sec);

    // Images and fonts change the track width after first paint.
    const refresh = () => ScrollTrigger.refresh();
    void document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [cinematic]);

  if (!cinematic) {
    return (
      <section id="timeline" aria-labelledby="timeline-title" className="bg-soot px-[var(--pad)] py-24 md:py-32">
        <h2 id="timeline-title" className="display wd text-[clamp(2.25rem,11vw,5rem)] font-[760] [--wd:100]">
          Timeline
        </h2>
        <p className="mt-4 max-w-[38ch] text-body text-pale">Six releases, from the debut album to the new one.</p>
        <ol className="mt-12 border-l border-smoke">
          {MILESTONES.map((m) => (
            <li key={m.title} className="relative grid grid-cols-[minmax(0,4.5rem)_minmax(0,1fr)] gap-4 pb-12 pl-5 last:pb-0 min-[400px]:grid-cols-[5.5rem_minmax(0,1fr)] min-[400px]:gap-5 min-[400px]:pl-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
              <span className="absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full bg-bone" aria-hidden="true" />
              <img src={m.image} alt="" loading="lazy" className="aspect-square w-full object-cover" />
              <div>
                <p className="text-meta text-pale">{m.date}</p>
                <h3 className="display wd mt-1 break-words text-[clamp(1.35rem,7vw,1.75rem)] font-[760] [--wd:100]">{m.title}</h3>
                <p className="mt-1 text-meta text-pale">{m.subtitle}</p>
                <p className="mt-3 max-w-[40ch] text-body text-bone/80">{m.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section id="timeline" ref={section} aria-labelledby="timeline-title" className="relative h-screen overflow-hidden bg-soot">
      <div className="flex h-full flex-col justify-center">
        <div ref={track} className="flex w-max items-stretch pl-[var(--pad)] will-change-transform">
          <div className="flex w-[34vw] shrink-0 flex-col justify-between pr-16">
            <h2 id="timeline-title" className="display wd text-[clamp(3rem,6vw,7rem)] font-[760] [--wd:100]">
              Timeline
            </h2>
            <p className="max-w-[30ch] text-lead text-pale">Six releases, from the debut album to the new one.</p>
          </div>

          <ol className="flex">
            {MILESTONES.map((m) => (
              <li key={m.title} className="w-[max(30vw,400px)] shrink-0 pr-12">
                <p
                  data-date
                  className="display wd whitespace-nowrap text-[clamp(2.5rem,4.1vw,5rem)] text-bone [--wd:62]"
                  style={{ fontWeight: 250 }}
                >
                  {m.date}
                </p>
                <div className="relative my-6 h-px bg-smoke" aria-hidden="true">
                  <span className="absolute -top-1 left-0 h-[9px] w-[9px] rounded-full bg-bone" />
                </div>
                <img src={m.image} alt="" loading="lazy" className="aspect-square w-[62%] object-cover" />
                <h3 className="display wd mt-6 text-[clamp(1.75rem,2.4vw,2.6rem)] font-[760] [--wd:100]">{m.title}</h3>
                <p className="mt-1 text-meta text-pale">{m.subtitle}</p>
                <p className="mt-3 max-w-[34ch] text-body text-bone/80">{m.description}</p>
              </li>
            ))}
          </ol>
          <div className="w-[8vw] shrink-0" aria-hidden="true" />
        </div>
      </div>

      <div className="absolute inset-x-[var(--pad)] bottom-8 h-px bg-smoke" aria-hidden="true">
        <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-bone" />
      </div>
    </section>
  );
}
