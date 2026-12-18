import { useLayoutEffect, useRef } from 'react';
import { gsap } from '@/lib/scroll';

export type IntroVariant = 'full' | 'short';

const NAME = 'KSBVNDZ'.split('');
const LOUD = 'LOUDER'.split('');
const COLUMNS = 7;
const BAR = 2;
const GAP = 4;

/** How long the loader may take, in ms. The first visit gets the whole build-up. */
const TIMING = {
  full: { min: 1400, max: 4200 },
  short: { min: 400, max: 2200 },
} as const;

const BONE = '#ede6e3';
const ASH = '#6f6462';
const SIGNAL = '#e5101c';

const HEAVY = { fontVariationSettings: "'wdth' 125", fontWeight: 860 } as const;
const LOUDEST = { fontVariationSettings: "'wdth' 125", fontWeight: 900 } as const;

type Bar = { shape: number; phase: number; speed: number; peak: number };

type Props = {
  variant: IntroVariant;
  /** The curtain starts to lift: the page can begin its own entrance. */
  onReveal: () => void;
  /** The name has landed in the masthead. */
  onComplete: () => void;
};

/**
 * The page loads like a track building up. A near-silent waveform grows
 * louder with the real loading progress, drops, and the name lands in the
 * masthead as the screen lifts away in seven columns, one per letter.
 */
export function Intro({ variant, onReveal, onComplete }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const cb = useRef({ onReveal, onComplete });
  cb.current = { onReveal, onComplete };

  useLayoutEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const counter = count.current;
    const g = cv?.getContext('2d');
    if (!el || !cv || !counter || !g) return;

    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      gsap.set(q('[data-name-letter]'), { yPercent: 108 });
    }, el);

    const { min, max } = TIMING[variant];
    const wave = { p: 0, spike: 0, flat: 0, alpha: 1 };
    let bars: Bar[] = [];
    let W = 0;
    let H = 0;
    let dpr = 1;

    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      const n = Math.max(24, Math.floor((W + GAP) / (BAR + GAP)));
      if (n === bars.length) return;
      bars = Array.from({ length: n }, (_, i) => {
        const env = 0.5 + 0.22 * Math.sin(i * 0.19) + 0.18 * Math.sin(i * 0.053 + 1.7) + 0.28 * Math.random();
        return {
          shape: Math.min(1, Math.max(0.12, env)),
          phase: Math.random() * Math.PI * 2,
          speed: 5 + Math.random() * 9,
          peak: 0.62 + Math.random() * 0.38,
        };
      });
    };

    const draw = (now: number) => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (wave.alpha <= 0) return;
      g.globalAlpha = wave.alpha;

      const n = bars.length;
      const mid = H / 2;
      const used = n * BAR + (n - 1) * GAP;
      const off = (W - used) / 2;
      // Silence to loud: the whole waveform swells with the progress.
      const loud = 0.035 + 0.965 * Math.pow(wave.p, 1.5);
      const head = wave.p * n;
      const t = now / 1000;

      const played = new Path2D();
      const ahead = new Path2D();
      for (let i = 0; i < n; i++) {
        const b = bars[i];
        const ramp = 0.35 + 0.65 * (i / (n - 1));
        const wob = 0.62 + 0.38 * Math.sin(t * b.speed + b.phase);
        let h = mid * b.shape * ramp * wob * loud;
        const isPlayed = i < head;
        if (!isPlayed) h *= 0.5;
        h += (mid * b.peak - h) * wave.spike;
        h = Math.max(1, h * (1 - wave.flat));
        (isPlayed || wave.spike > 0.5 ? played : ahead).rect(off + i * (BAR + GAP), mid - h, BAR, h * 2);
      }
      g.fillStyle = ASH;
      g.fill(ahead);
      g.fillStyle = BONE;
      g.fill(played);

      // The playhead: the one red thing on screen, because something is playing.
      if (wave.p < 1 && wave.spike === 0) {
        const x = off + Math.min(used, head * (BAR + GAP)) - GAP / 2;
        g.fillStyle = SIGNAL;
        g.fillRect(x, mid - H * 0.42, 1, H * 0.84);
      }
      g.globalAlpha = 1;
    };

    let fontsReady = false;
    Promise.all([document.fonts?.load('400 1em Archivo'), document.fonts?.ready]).then(
      () => (fontsReady = true),
      () => (fontsReady = true),
    );
    const loaded = () => {
      let done = 0;
      let total = 2;
      if (fontsReady) done++;
      if (document.readyState === 'complete') done++;
      document.querySelectorAll<HTMLVideoElement>('#top video').forEach((v) => {
        total++;
        if (v.readyState >= 2) done++;
      });
      return done / total;
    };

    let shown = -1;
    const renderCount = (p: number) => {
      const pct = Math.round(p * 100);
      if (pct !== shown) {
        shown = pct;
        counter.textContent = String(pct).padStart(3, '0');
      }
      counter.style.fontVariationSettings = `'wdth' ${(62 + 63 * p).toFixed(1)}`;
      counter.style.fontWeight = String(Math.round(100 + 800 * p));
    };

    let tl: gsap.core.Timeline | null = null;
    let skipped = false;

    const toReveal = () => {
      if (tl && tl.time() < tl.labels.reveal) tl.seek(tl.labels.reveal - 0.01);
    };

    const build = () => {
      const nameBox = q('[data-name]')[0] as HTMLElement;
      const loudBox = q('[data-loud-word]')[0] as HTMLElement;
      const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 24;

      // Put the name exactly where the masthead will be, then lift it to the middle.
      const mark = document.querySelector<HTMLElement>('[data-masthead]');
      let left = pad;
      let top = 84;
      let fs = 0;
      if (mark) {
        const r = mark.getBoundingClientRect();
        left = r.left;
        top = r.top;
        fs = parseFloat(getComputedStyle(mark).fontSize);
      }
      if (!fs) {
        nameBox.style.fontSize = '100px';
        fs = ((window.innerWidth - pad * 2) / nameBox.scrollWidth) * 100 * 0.995;
      }
      nameBox.style.fontSize = `${fs}px`;
      nameBox.style.left = `${left}px`;
      nameBox.style.top = `${top}px`;
      const nr = nameBox.getBoundingClientRect();

      // LOUDER is set to the same width as the name, so one can replace the other.
      loudBox.style.fontSize = '100px';
      loudBox.style.fontSize = `${(nr.width / loudBox.scrollWidth) * 100}px`;

      ctx.add(() => {
        gsap.set(nameBox, { y: (window.innerHeight - nr.height) / 2 - top });

        tl = gsap.timeline({ onComplete: () => cb.current.onComplete() });
        tl.addLabel('drop')
          .to(wave, { spike: 1, duration: 0.1, ease: 'power2.out' }, 'drop')
          .to('[data-shake]', { keyframes: { x: [0, -9, 7, -4, 2, 0] }, duration: 0.3, ease: 'none' }, 'drop')
          .to(wave, { flat: 1, duration: 0.45, ease: 'expo.in' }, 'drop+=0.14')
          .to(wave, { alpha: 0, duration: 0.2 }, 'drop+=0.55')
          .to('[data-count]', { yPercent: 105, duration: 0.5, ease: 'power3.in' }, 'drop')
          .to('[data-corner]', { autoAlpha: 0, duration: 0.3 }, 'drop');

        const quick = variant === 'short';
        let nameAt = 'drop+=0.25';
        if (variant === 'full') {
          tl.addLabel('words', 'drop+=0.6')
            .fromTo(
              '[data-w1]',
              { autoAlpha: 0, letterSpacing: '0.9em' },
              { autoAlpha: 1, letterSpacing: '0.45em', duration: 0.5, ease: 'power2.out' },
              'words',
            )
            .to('[data-w1]', { autoAlpha: 0, duration: 0.1 }, 'words+=0.52')
            .fromTo(
              '[data-w2]',
              { autoAlpha: 0, scale: 0.9 },
              { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power3.out' },
              'words+=0.58',
            )
            .to('[data-w2]', { autoAlpha: 0, duration: 0.08 }, 'words+=0.92')
            .addLabel('slam', 'words+=0.98')
            .fromTo(
              '[data-loud]',
              { autoAlpha: 0, scale: 1.5 },
              { autoAlpha: 1, scale: 1, duration: 0.42, ease: 'expo.out' },
              'slam',
            )
            .fromTo(
              '[data-ghost]',
              { autoAlpha: 0.9, x: -24 },
              { autoAlpha: 0, x: 0, duration: 0.6, ease: 'power3.out' },
              'slam+=0.05',
            )
            .to(
              '[data-shake]',
              { keyframes: { x: [0, -14, 11, -7, 4, -2, 0], y: [0, 5, -4, 3, -1, 0, 0] }, duration: 0.42, ease: 'none' },
              'slam+=0.05',
            )
            .addLabel('swap', 'slam+=0.72')
            .to('[data-loud-letter]', { yPercent: -108, duration: 0.45, ease: 'power3.in', stagger: 0.03 }, 'swap');
          nameAt = 'swap+=0.25';
        }

        tl.to('[data-name-letter]', { yPercent: 0, duration: quick ? 0.6 : 0.75, ease: 'expo.out', stagger: quick ? 0.03 : 0.04 }, nameAt)
          .addLabel('reveal', '>-0.3')
          .call(
            () => {
              el.style.pointerEvents = 'none';
              removeSkip();
              cb.current.onReveal();
            },
            undefined,
            'reveal',
          )
          .to('[data-col]', { yPercent: -100, duration: quick ? 0.9 : 1.05, ease: 'expo.inOut', stagger: quick ? 0.04 : 0.05 }, 'reveal')
          .to(nameBox, { y: 0, duration: quick ? 1 : 1.1, ease: 'expo.inOut' }, 'reveal')
          .to('[data-grain]', { autoAlpha: 0, duration: 0.5 }, 'reveal+=0.3');

        if (skipped) toReveal();
      });
    };

    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && ['Tab', 'Shift', 'Alt', 'Control', 'Meta'].includes(e.key)) return;
      skipped = true;
      toReveal();
    };
    const removeSkip = () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);

    size();
    window.addEventListener('resize', size);

    const start = performance.now();
    let last = start;
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
      last = Math.max(last, now);
      if (!tl) {
        const elapsed = Math.max(0, now - start);
        let target = Math.max(loaded(), Math.min(0.9, elapsed / max));
        if (elapsed >= max || skipped) target = 1;
        if (!skipped) target = Math.min(target, elapsed / min);
        // Ease toward the target, but never crawl: no lingering at 99.
        const k = 1 - Math.exp(-dt * (skipped ? 24 : 5));
        wave.p = Math.min(target, wave.p + Math.max((target - wave.p) * k, dt * 0.6));
        if (target >= 1 && wave.p >= 1) build();
        renderCount(wave.p);
      }
      draw(now);
      if (wave.alpha > 0 || !tl) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      removeSkip();
      window.removeEventListener('resize', size);
      ctx.revert();
    };
  }, [variant]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] cursor-default select-none overflow-hidden" aria-hidden="true">
      {/* The curtain: seven columns, one per letter of the name. */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <div key={i} data-col className="-mr-px h-full flex-1 bg-soot" />
        ))}
      </div>

      <div data-shake className="absolute inset-0">
        <canvas
          ref={canvas}
          className="absolute left-[var(--pad)] top-1/2 h-[min(30vh,240px)] w-[calc(100%-2*var(--pad))] -translate-y-1/2"
        />

        <p data-corner className="absolute left-[var(--pad)] top-5 text-meta font-semibold text-bone md:top-6">
          KsBvndz
        </p>
        <p data-corner className="absolute right-[var(--pad)] top-5 text-meta text-pale md:top-6">
          Silence Feels Louder
        </p>
        <div data-corner className="absolute bottom-6 left-[var(--pad)] text-meta md:bottom-8">
          <p className="text-bone">Turn your sound up</p>
          <p className="mt-1 text-pale">Tap or press a key to skip</p>
        </div>
        <div className="absolute bottom-4 right-[var(--pad)] overflow-hidden md:bottom-6">
          <span
            ref={count}
            data-count
            className="display tabular block text-[clamp(3rem,15vw,12rem)] leading-[0.8] text-bone"
            style={{ fontVariationSettings: "'wdth' 62", fontWeight: 100 }}
          >
            000
          </span>
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
          <span data-w1 className="display wd invisible absolute text-[clamp(1.1rem,2.4vw,2rem)] font-[200] text-pale [--wd:62]">
            Silence
          </span>
          <span data-w2 className="display wd invisible absolute text-[clamp(2.75rem,8vw,7rem)] font-[440] text-bone [--wd:90]">
            feels
          </span>
          <div data-loud className="invisible absolute">
            <div data-loud-word className="display relative w-max whitespace-nowrap leading-[0.8]">
              <span data-ghost className="absolute inset-0 text-signal" aria-hidden="true">
                {LOUD.map((ch, i) => (
                  <span key={i} className="inline-block" style={LOUDEST}>
                    {ch}
                  </span>
                ))}
              </span>
              <span className="relative block overflow-hidden pb-[0.04em] text-bone">
                {LOUD.map((ch, i) => (
                  <span key={i} data-loud-letter className="inline-block" style={LOUDEST}>
                    {ch}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Matches the masthead letter for letter, so the hand-off is seamless. */}
      <div data-name className="absolute left-0 top-0 w-max text-bone">
        <span className="display block overflow-hidden whitespace-nowrap pb-[0.04em] leading-[0.8]">
          {NAME.map((ch, i) => (
            <span key={i} data-name-letter className="inline-block" style={HEAVY}>
              {ch}
            </span>
          ))}
        </span>
      </div>

      <div data-grain className="grain" />
    </div>
  );
}
