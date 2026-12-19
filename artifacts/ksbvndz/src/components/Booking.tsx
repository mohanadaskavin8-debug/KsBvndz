import { useEffect, useRef, useState } from 'react';
import { neonFont, neonLetter } from '@/lib/neon';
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

const SIGN = 'KSBVNDZ'.split('');
/** The order the tubes catch, as in the intro: the V last. */
const IGNITE = [0, 4, 2, 6, 5, 1, 3];

/** The page ends on his sign again: its tubes flicker on once it comes into view. */
export function Footer() {
  const sign = useRef<HTMLParagraphElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = sign.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setOn(true);
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <footer className="overflow-x-clip bg-soot px-[var(--pad)] pb-6 pt-10">
      <p
        ref={sign}
        data-on={on}
        className="display select-none whitespace-nowrap pb-[0.04em] text-[calc((100vw-2*var(--pad))/4.63)] leading-[0.8] tracking-[0.22em] min-[600px]:text-[calc((100vw-2*var(--pad))/5.11)] min-[600px]:tracking-[0.3em]"
        style={neonFont}
        aria-hidden="true"
      >
        {SIGN.map((ch, i) => (
          <span key={i} className="relative inline-block" style={i === SIGN.length - 1 ? { letterSpacing: 0 } : undefined}>
            <span className="neon-tube">{ch}</span>
            <span className="neon-lit absolute inset-0" style={{ ...neonLetter, '--d': `${IGNITE[i] * 0.13}s` } as React.CSSProperties}>
              {ch}
            </span>
          </span>
        ))}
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
