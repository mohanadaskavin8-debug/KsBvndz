import { useRef, useState } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { ALBUM, EMAIL, SOCIALS } from '@/data/site';

export function Booking() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="booking" aria-labelledby="booking-title" className="bg-soot px-[var(--pad)] pb-20 pt-24 md:pb-28 md:pt-36">
      <div className="mx-auto grid max-w-[1680px] gap-x-10 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="booking-title" className="display wd text-[min(11vw,2.75rem)] font-[780] [--wd:100] md:text-[clamp(2.75rem,8vw,8.5rem)]">
            Booking
          </h2>
          <p className="mt-6 max-w-[36ch] text-lead text-pale">For shows, features and press, send an email.</p>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={`mailto:${EMAIL}`}
              className="display hover-widen wd break-all text-[clamp(1.6rem,4.4vw,4.4rem)] font-[700] normal-case [--wd:80] hover:[--wd:110] focus-visible:[--wd:110]"
            >
              {EMAIL}
            </a>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-10 items-center gap-2 border border-bone/30 px-4 text-meta font-semibold transition-colors hover:border-bone"
              aria-live="polite"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Email copied' : 'Copy email'}
            </button>
          </div>
        </div>

        <ul className="self-end border-t border-smoke lg:col-span-4 lg:col-start-9">
          {SOCIALS.map((s) => (
            <li key={s.name} className="border-b border-smoke">
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 py-4 text-pale transition-colors hover:text-bone focus-visible:text-bone"
              >
                <s.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hover-widen wd text-lead font-semibold text-bone [--wd:100] group-hover:[--wd:118]">{s.name}</span>
                <span className="ml-auto text-meta">{s.handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Footer() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const w = useTransform(scrollYProgress, [0.15, 1], [62, 125]);
  const g = useTransform(scrollYProgress, [0.15, 1], [200, 860]);
  const settings = useMotionTemplate`'wdth' ${w}`;

  return (
    <footer ref={ref} className="overflow-hidden bg-soot px-[var(--pad)] pb-6 pt-10">
      <p
        className="display select-none whitespace-nowrap text-[calc((100vw-2*var(--pad))/6.6)] leading-[0.8] text-bone"
        aria-hidden="true"
      >
        <motion.span
          className="inline-block"
          style={reduce ? { fontVariationSettings: "'wdth' 125", fontWeight: 860 } : { fontVariationSettings: settings, fontWeight: g }}
        >
          KSBVNDZ
        </motion.span>
      </p>
      <div className="mt-6 flex flex-col gap-3 border-t border-smoke pt-5 text-meta text-pale sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} KsBvndz. {ALBUM.label}, Toronto.
        </p>
        <a href="#top" className="sweep self-start pb-0.5 text-bone sm:self-auto">
          Back to top
        </a>
      </div>
    </footer>
  );
}
