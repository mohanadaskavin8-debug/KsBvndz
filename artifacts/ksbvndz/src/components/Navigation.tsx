import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, frame, motion, useReducedMotion } from 'framer-motion';
import { lockScroll } from '@/lib/scroll';
import { neonFont, neonLetter, neonTracking } from '@/lib/neon';
import { EMAIL, SOCIALS } from '@/data/site';

const LINKS = [
  { href: '#album', label: 'Album' },
  { href: '#film', label: 'Film' },
  { href: '#story', label: 'Story' },
  { href: '#releases', label: 'Releases' },
  { href: '#photos', label: 'Photos' },
  { href: '#booking', label: 'Booking' },
];

const WORD = 'KSBVNDZ'.split('');
const SMALL = 22;

/**
 * The wordmark is his red neon sign. It starts as the hero's masthead, set to
 * the full width of the screen, and shrinks into the nav logo as you scroll.
 * The shrink is a GPU transform, so the glow isn't redrawn on every frame;
 * at rest it is set at its real size so it stays sharp.
 */
type NavProps = {
  ready: boolean;
  /** When the wordmark shows. Defaults to `ready`. */
  markReady?: boolean;
  /** The intro hands its own copy of the sign over, so show it at once. */
  handoff?: boolean;
};

export function Navigation({ ready, markReady = ready, handoff = false }: NavProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const mark = useRef<HTMLAnchorElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const el = mark.current;
    const bar = header.current;
    if (!el || !bar) return;

    let large = 200;
    let lastY = window.scrollY;
    let hidden = false;
    let mode: 'large' | 'shrink' | 'small' | null = null;

    const update = () => {
      const y = window.scrollY;
      const range = window.innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, y / range));
      const e = 1 - Math.pow(1 - p, 3);
      const topLarge = window.innerWidth < 768 ? 64 : 76;

      const next = p <= 0 ? 'large' : p >= 1 ? 'small' : 'shrink';
      if (next !== mode) {
        mode = next;
        el.style.fontSize = `${next === 'small' ? SMALL : large}px`;
        el.style.willChange = next === 'shrink' ? 'transform' : 'auto';
      }
      const scale = next === 'shrink' ? (large + (SMALL - large) * e) / large : 1;
      el.style.transform = `translate3d(0, ${(topLarge * (1 - e)).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      const solid = p >= 0.98 ? 'true' : 'false';
      if (bar.dataset.solid !== solid) bar.dataset.solid = solid;

      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (p >= 1 && goingDown && !hidden) {
        hidden = true;
        bar.dataset.hidden = 'true';
      } else if ((goingUp || p < 1) && hidden) {
        hidden = false;
        bar.dataset.hidden = 'false';
      }
      if (goingDown || goingUp) lastY = y;
    };

    const measure = () => {
      el.style.letterSpacing = `${neonTracking(window.innerWidth)}em`;
      el.style.transform = 'none';
      el.style.fontSize = '100px';
      const w100 = el.scrollWidth;
      // --pad is a clamp(), so read the margin it resolves to from the mark itself.
      const pad = parseFloat(getComputedStyle(el).left) || 24;
      large = Math.max(SMALL, ((window.innerWidth - pad * 2) / w100) * 100 * 0.995);
      mode = null;
      update();
    };

    // Runs in the same frame as the smooth scroll, after it has moved.
    const onScroll = () => frame.render(update);

    measure();
    void document.fonts?.ready.then(measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Now and then a tube hums, like any old sign.
  useEffect(() => {
    if (reduce || !markReady) return;
    let timer = 0;
    const hum = () => {
      const pick = letters.current[Math.floor(Math.random() * letters.current.length)];
      if (pick && !document.hidden) {
        const steps: [number, number][] = [[0.35, 0], [1, 70], [0.55, 140], [1, 190]];
        steps.forEach(([o, at]) => window.setTimeout(() => (pick.style.opacity = String(o)), at));
      }
      timer = window.setTimeout(hum, 5000 + Math.random() * 7000);
    };
    timer = window.setTimeout(hum, 4000);
    return () => window.clearTimeout(timer);
  }, [reduce, markReady]);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header
        ref={header}
        data-hidden="false"
        data-solid="false"
        className="group/nav pointer-events-none fixed inset-x-0 top-0 z-50 text-bone transition-transform duration-500 ease-out-quint data-[hidden=true]:-translate-y-[140%]"
      >
        <div
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-soot/90 via-soot/50 to-transparent opacity-0 transition-opacity duration-500 group-data-[solid=true]/nav:opacity-100"
          aria-hidden="true"
        />
        <a
          ref={mark}
          data-masthead
          href="#top"
          aria-label="KsBvndz, back to top"
          className="display pointer-events-auto absolute left-[var(--pad)] top-5 block origin-top-left whitespace-nowrap pb-[0.04em] leading-[0.8] md:top-6"
          style={{ fontSize: SMALL, ...neonFont }}
        >
          <span
            aria-hidden="true"
            className="block"
            style={{
              opacity: markReady ? 1 : 0,
              transition: handoff || reduce ? 'none' : 'opacity 0.8s ease',
            }}
          >
            {WORD.map((ch, i) => (
              <span
                key={i}
                ref={(node) => {
                  letters.current[i] = node;
                }}
                className="inline-block"
                // No tracking after the last letter, so the sign spans the screen edge to edge.
                style={i === WORD.length - 1 ? { ...neonLetter, letterSpacing: 0 } : neonLetter}
              >
                {ch}
              </span>
            ))}
          </span>
        </a>

        <div className="relative flex items-start justify-end px-[var(--pad)] pt-5 md:pt-6">
          <nav aria-label="Sections" className="pointer-events-auto hidden md:block">
            <ul className="flex gap-7 text-meta font-medium">
              {LINKS.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={ready ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: 0.8, delay: 0.5 + i * 0.05 }}
                >
                  <a href={l.href} className="sweep pb-0.5">
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="pointer-events-auto -mr-2 -mt-1 p-2 text-meta font-medium md:hidden"
            aria-expanded={open}
            aria-controls="menu"
          >
            Menu
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[70] flex flex-col bg-soot px-[var(--pad)] pb-8 pt-5"
            initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <div className="flex items-start justify-between">
              <span className="display text-[22px] leading-[0.8] tracking-[0.3em]" style={{ ...neonFont, ...neonLetter }}>
                KSBVNDZ
              </span>
              <button type="button" onClick={() => setOpen(false)} className="-mr-2 -mt-1 p-2 text-meta font-medium">
                Close
              </button>
            </div>

            <nav aria-label="Sections" className="mt-auto">
              <ul className="flex flex-col">
                {LINKS.map((l, i) => (
                  <motion.li
                    key={l.href}
                    className="overflow-hidden border-b border-smoke"
                    initial={reduce ? false : { opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.25 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <a
                      ref={i === 0 ? firstLink : undefined}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="display hover-widen block py-2 text-[13vw] leading-[0.95] [--wd:75] wd font-[700] hover:[--wd:125] focus-visible:[--wd:125]"
                    >
                      {l.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="mt-8 flex flex-col gap-4 text-meta text-pale">
              <a href={`mailto:${EMAIL}`} className="text-bone">
                {EMAIL}
              </a>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {SOCIALS.map((s) => (
                  <li key={s.name}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
