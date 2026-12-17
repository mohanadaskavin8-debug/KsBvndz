import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useVelocity, useTransform } from 'framer-motion';
import { RELEASES, SPOTIFY_URL, type Release } from '@/data/site';
import { useFinePointer } from '@/hooks/use-media-query';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDate(iso: string) {
  const [, m, d] = iso.split('-').map(Number);
  return d ? `${MONTHS[m - 1]} ${d}` : MONTHS[m - 1];
}

const byYear = RELEASES.reduce<Record<string, Release[]>>((acc, r) => {
  const y = r.date.slice(0, 4);
  (acc[y] ??= []).push(r);
  return acc;
}, {});
const YEARS = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));

export function Releases() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState<Release | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const vx = useVelocity(sx);
  const rotate = useTransform(vx, [-2000, 0, 2000], [-10, 0, 10], { clamp: true });

  const follow = fine && !reduce;

  return (
    <section id="releases" aria-labelledby="releases-title" className="relative bg-soot px-[var(--pad)] py-24 md:py-36">
      <div className="mx-auto max-w-[1680px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="releases-title" className="display wd text-[min(11vw,2.75rem)] font-[780] [--wd:100] md:text-[clamp(2.75rem,8vw,8.5rem)]">
            Discography
          </h2>
          <a href={SPOTIFY_URL} target="_blank" rel="noopener noreferrer" className="sweep pb-0.5 text-meta font-semibold">
            Everything on Spotify
          </a>
        </div>

        <div
          ref={listRef}
          className="mt-14 md:mt-20"
          onPointerEnter={(e) => {
            if (!follow) return;
            x.set(e.clientX);
            y.set(e.clientY);
            sx.jump(e.clientX);
            sy.jump(e.clientY);
          }}
          onPointerMove={(e) => {
            if (!follow) return;
            x.set(e.clientX);
            y.set(e.clientY);
          }}
          onPointerLeave={() => setHovered(null)}
        >
          {YEARS.map((year) => (
            <div key={year} className="grid gap-x-10 border-t border-smoke md:grid-cols-12">
              <h3 className="tabular pt-4 text-meta font-semibold text-pale md:col-span-2 md:pt-6">{year}</h3>
              <ul className="md:col-span-10">
                {byYear[year].map((r) => (
                  <li key={r.title} className="border-b border-smoke last:border-b-0">
                    <a
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(r)}
                      onFocus={() => fine && setHovered(r)}
                      onBlur={() => setHovered(null)}
                      className="group grid grid-cols-[3.25rem_1fr_auto] items-center gap-4 py-3 md:grid-cols-[1fr_8rem_5rem] md:gap-6 md:py-4"
                    >
                      <img
                        src={r.image}
                        alt=""
                        loading="lazy"
                        className="aspect-square w-full object-cover md:hidden"
                      />
                      <span
                        className={`display hover-widen wd block text-[clamp(1.6rem,3.6vw,3.6rem)] leading-[0.95] [--wd:75] md:group-hover:[--wd:112] md:group-focus-visible:[--wd:112] ${
                          hovered && hovered !== r ? 'text-bone/35' : 'text-bone'
                        } font-[680]`}
                      >
                        {r.title}
                        <span className="mt-1 block text-meta font-normal normal-case tracking-normal text-pale md:hidden" style={{ fontVariationSettings: "'wdth' 100" }}>
                          {r.kind}, {formatDate(r.date)}
                        </span>
                      </span>
                      <span className="hidden text-meta text-pale md:block">{r.kind}</span>
                      <span className="tabular hidden text-right text-meta text-pale md:block">{formatDate(r.date)}</span>
                      <span className="sr-only">, opens on {r.href === SPOTIFY_URL ? 'Spotify' : 'the album page'}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {follow && (
        <motion.div
          className="pointer-events-none fixed left-0 top-0 z-40 h-[clamp(200px,20vw,300px)] w-[clamp(200px,20vw,300px)]"
          style={{ x: sx, y: sy, rotate, translateX: '-50%', translateY: '-50%' }}
          aria-hidden="true"
        >
          <AnimatePresence>
            {hovered && (
              <motion.img
                key={hovered.title}
                src={hovered.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]"
                initial={{ opacity: 0, scale: 0.85, clipPath: 'inset(50% 0% 50% 0%)' }}
                animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
