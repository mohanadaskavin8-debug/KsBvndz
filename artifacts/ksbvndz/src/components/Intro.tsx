import { useLayoutEffect, useRef } from 'react';
import { gsap } from '@/lib/scroll';

export type IntroVariant = 'full' | 'short';

const NAME = 'KSBVNDZ'.split('');
/** The order the tubes catch. The V, his A, holds out until the page is ready. */
const ORDER = [0, 5, 2, 6, 1, 4];
const V = 3;

/** How long the loader may take, in ms. The first visit lights the sign tube by tube. */
const TIMING = {
  full: { min: 2600, max: 5200 },
  short: { min: 450, max: 2200 },
} as const;

const NEON = '#ff4b3e';
const BONE = '#ede6e3';
/** Neon glow, scaled by --glow so it can fade as the sign becomes the wordmark. */
const GLOW = [
  '0 0 0.03em rgba(255,176,166,calc(0.9*var(--glow)))',
  '0 0 0.1em rgba(255,48,36,calc(0.95*var(--glow)))',
  '0 0 0.32em rgba(229,16,28,calc(0.8*var(--glow)))',
  '0 0 0.85em rgba(229,16,28,calc(0.5*var(--glow)))',
].join(', ');

/** The sign: his condensed, wide-tracked logo. The masthead: the site's wide wordmark. */
const SIGN = { wdth: 62, wght: 620 };
const MAST = { wdth: 125, wght: 860, tracking: -0.012 };

// Smoke: value noise rendered small and stretched, lit red by the sign.
const hash = (x: number, y: number) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const noise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => {
  let s = 0;
  let amp = 0.5;
  for (let o = 0; o < 3; o++) {
    s += amp * noise(x, y);
    x *= 2.03;
    y *= 2.03;
    amp *= 0.5;
  }
  return s / 0.875;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Props = {
  variant: IntroVariant;
  /** The iris starts to open: the page can begin its own entrance. */
  onReveal: () => void;
  /** The name has landed in the masthead. */
  onComplete: () => void;
};

/**
 * The name as his sign: red neon in a smoky room. The tubes catch one by one
 * as the page loads, the V last. A camera flash, then the sign becomes the
 * site's wordmark and rides up into the masthead while a fisheye iris opens.
 */
export function Intro({ variant, onReveal, onComplete }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const cb = useRef({ onReveal, onComplete });
  cb.current = { onReveal, onComplete };
  const skipHint =
    typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches ? 'Click to skip' : 'Tap to skip';

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = <T extends Element = HTMLElement>(s: string) => Array.from(el.querySelectorAll<T & Element>(s)) as T[];
    const bg = q<HTMLDivElement>('[data-bg]')[0];
    const smokeCv = q<HTMLCanvasElement>('[data-smoke]')[0];
    const sign = q<HTMLDivElement>('[data-sign]')[0];
    const tagline = q<HTMLParagraphElement>('[data-tagline]')[0];
    const counter = q<HTMLSpanElement>('[data-count]')[0];
    const lit = q<HTMLSpanElement>('[data-lit]');
    const tubes = q<HTMLSpanElement>('[data-tube]');
    const sctx = smokeCv?.getContext('2d');
    if (!bg || !smokeCv || !sign || !tagline || !counter || !sctx || lit.length !== NAME.length) return;

    const quick = variant === 'short';
    const { min, max } = TIMING[variant];
    const ctx = gsap.context(() => {}, el);

    // ---------- Layout: the sign centred, sized to the screen ----------
    let W = window.innerWidth;
    let H = window.innerHeight;
    let neonFs = 100;
    let tracking = 0.3;
    let mast = { left: 0, top: 0, fs: 0 };
    let morphing = false;

    const apply = (e: number) => {
      const fs = lerp(neonFs, mast.fs || neonFs, e);
      const ls = lerp(tracking, MAST.tracking, e);
      sign.style.fontSize = `${fs}px`;
      sign.style.letterSpacing = `${ls}em`;
      // Leading pad balances the tracking after the last letter, so the sign sits centred.
      sign.style.paddingLeft = `${lerp(tracking, 0, e)}em`;
      sign.style.fontVariationSettings = `'wdth' ${lerp(SIGN.wdth, MAST.wdth, e).toFixed(2)}`;
      sign.style.fontWeight = String(Math.round(lerp(SIGN.wght, MAST.wght, e)));
      const w = sign.offsetWidth;
      const h = sign.offsetHeight;
      const x = lerp((W - w) / 2, mast.left, e);
      const y = lerp((H - h) / 2 - H * 0.035, mast.top, e);
      sign.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (e === 0) tagline.style.top = `${y + h + Math.max(20, H * 0.035)}px`;
    };

    const layout = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      tracking = W < 600 ? 0.22 : 0.3;
      neonFs = 100;
      apply(0);
      const target = Math.min(W * 0.86, 1180);
      neonFs = Math.min((target / sign.offsetWidth) * 100, H * 0.3);
      if (!morphing) apply(0);
    };

    // ---------- Smoke ----------
    let SW = 0;
    let SH = 0;
    let img: ImageData | null = null;
    const sizeSmoke = () => {
      const px = 5200;
      SW = Math.max(32, Math.round(Math.sqrt((px * W) / H)));
      SH = Math.max(32, Math.round(px / SW));
      smokeCv.width = SW;
      smokeCv.height = SH;
      img = sctx.createImageData(SW, SH);
    };
    const light = { surge: 0 };
    const drawSmoke = (t: number) => {
      if (!img) return;
      let glow = 0;
      for (const l of lit) glow += Number(gsap.getProperty(l, 'opacity')) || 0;
      glow = (glow / lit.length) * (1 + light.surge * 1.4);
      const data = img.data;
      const unit = 3.2 / SH;
      const aspect = W / H;
      for (let y = 0; y < SH; y++) {
        const dy = y / SH - 0.46;
        for (let x = 0; x < SW; x++) {
          const nx = x * unit;
          const ny = y * unit;
          const qn = fbm(nx * 0.8 + t * 0.03, ny * 0.8 - t * 0.05);
          let d = fbm(nx + qn * 1.6 - t * 0.04, ny + qn * 1.3 + t * 0.09);
          d = Math.max(0, (d - 0.38) * 1.9);
          d *= d;
          const dx = (x / SW - 0.5) * aspect;
          const L = Math.exp(-(dx * dx * 2.2 + dy * dy * 9)) * glow;
          const i = (y * SW + x) * 4;
          data[i] = 7 + 70 * d + L * (38 + 210 * d);
          data[i + 1] = 5 + 62 * d + L * (5 + 22 * d);
          data[i + 2] = 6 + 60 * d + L * (7 + 20 * d);
          data[i + 3] = 255;
        }
      }
      sctx.putImageData(img, 0, 0);
    };

    // ---------- Neon ----------
    const flickers: gsap.core.Timeline[] = [];
    /** A tube catching: a few stutters, then it holds. */
    const ignite = (i: number, fast: boolean) => {
      const pattern = fast
        ? [0.9, 0.04, 0, 0.05, 1]
        : [0.85, 0.05, 0, 0.08, 0.5, 0.03, 0, 0.14, 1, 0.06, 0.25, 0.04, 1];
      const t = gsap.timeline();
      let at = 0;
      for (let k = 0; k < pattern.length; k += 2) {
        t.set(lit[i], { opacity: pattern[k] }, at);
        at += pattern[k + 1] ?? 0;
      }
      flickers.push(t);
      return t;
    };
    /** The V trying and failing to catch while the last of the page loads. */
    const blip = () => {
      const t = gsap.timeline();
      t.set(lit[V], { opacity: 0.7 }).set(lit[V], { opacity: 0 }, 0.04 + Math.random() * 0.05);
      if (Math.random() > 0.5) t.set(lit[V], { opacity: 0.4 }, 0.14).set(lit[V], { opacity: 0 }, 0.18);
      flickers.push(t);
    };

    // ---------- Loading ----------
    let fontsReady = false;
    Promise.all([document.fonts?.load('620 1em Archivo'), document.fonts?.ready]).then(
      () => {
        fontsReady = true;
        if (!morphing) layout();
      },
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

    let tl: gsap.core.Timeline | null = null;
    let skipped = false;
    let lightsOn = 0;
    let nextBlip = 0;
    let shown = -1;

    const toReveal = () => {
      if (tl && tl.time() < tl.labels.reveal) tl.seek(tl.labels.reveal - 0.01);
    };

    const build = () => {
      // Where the masthead will be.
      const mark = document.querySelector<HTMLElement>('[data-masthead]');
      const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 24;
      if (mark) {
        const r = mark.getBoundingClientRect();
        mast = { left: r.left, top: r.top, fs: parseFloat(getComputedStyle(mark).fontSize) };
      } else {
        mast = { left: pad, top: 84, fs: neonFs };
      }
      layout();

      const iris = { r: 0 };
      const soft = Math.min(W, H) * 0.24;
      const far = Math.hypot(W, H) / 2 + soft;
      const setIris = () => {
        const m = `radial-gradient(circle at 50% 50%, transparent ${iris.r.toFixed(1)}px, #000 ${(iris.r + soft).toFixed(1)}px)`;
        bg.style.maskImage = m;
        bg.style.webkitMaskImage = m;
      };
      iris.r = -soft - 2;
      const morph = { e: 0 };

      ctx.add(() => {
        tl = gsap.timeline({ onComplete: () => cb.current.onComplete() });
        // Every tube that is still stuttering settles; the V finally catches.
        flickers.forEach((f) => f.kill());
        lit.forEach((l, i) => i !== V && gsap.set(l, { opacity: 1 }));
        tl.add(ignite(V, quick), 0)
          .addLabel('surge', quick ? 0.12 : 0.42)
          // A camera flash, and the sign surges.
          .fromTo('[data-flash]', { opacity: 0 }, { opacity: 0.6, duration: 0.04, ease: 'none' }, 'surge')
          .to('[data-flash]', { opacity: 0, duration: 0.4, ease: 'power2.out' }, 'surge+=0.04')
          .fromTo(sign, { filter: 'brightness(2.1)' }, { filter: 'brightness(1)', duration: 0.8, ease: 'power2.out' }, 'surge')
          .fromTo(light, { surge: 1 }, { surge: 0, duration: 0.9, ease: 'power2.out' }, 'surge')
          .to('[data-corner]', { autoAlpha: 0, duration: 0.3 }, 'surge');
        if (!quick) {
          // The hum of an old sign: the S drops out for a beat.
          tl.set(lit[1], { opacity: 0.2 }, 'surge+=0.5')
            .set(lit[1], { opacity: 1 }, 'surge+=0.55')
            .set(lit[1], { opacity: 0.45 }, 'surge+=0.62')
            .set(lit[1], { opacity: 1 }, 'surge+=0.66');
        }
        tl.addLabel('reveal', quick ? 'surge+=0.35' : 'surge+=0.85')
          .call(
            () => {
              morphing = true;
              el.style.pointerEvents = 'none';
              removeSkip();
              cb.current.onReveal();
            },
            undefined,
            'reveal',
          )
          .fromTo(iris, { r: -soft - 2 }, { r: far, duration: 1.35, ease: 'power3.inOut', onUpdate: setIris }, 'reveal')
          .to(morph, { e: 1, duration: 1.25, ease: 'expo.inOut', onUpdate: () => apply(morph.e) }, 'reveal')
          .to(lit, { color: BONE, duration: 0.9, ease: 'power2.inOut' }, 'reveal+=0.1')
          .to(sign, { '--glow': 0, duration: 0.9, ease: 'power2.inOut' }, 'reveal+=0.1')
          .to(tubes, { opacity: 0, duration: 0.35 }, 'reveal')
          .to(tagline, { autoAlpha: 0, duration: 0.3 }, 'reveal')
          .to('[data-grain]', { autoAlpha: 0, duration: 0.5 }, 'reveal+=0.3')
          .set(sign, { filter: 'none' });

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

    const onResize = () => {
      if (morphing) return;
      layout();
      sizeSmoke();
    };
    layout();
    sizeSmoke();
    window.addEventListener('resize', onResize);

    const start = performance.now();
    let last = start;
    let p = 0;
    let frame = 0;
    let every = 2;
    let cost = 0;
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
      last = Math.max(last, now);
      if (!tl) {
        const elapsed = Math.max(0, now - start);
        let target = Math.max(loaded(), Math.min(0.9, elapsed / max));
        if (elapsed >= max || skipped) target = 1;
        if (!skipped) target = Math.min(target, elapsed / min);
        const k = 1 - Math.exp(-dt * (skipped ? 24 : 5));
        p = Math.min(target, p + Math.max((target - p) * k, dt * 0.6));

        // One tube per seventh of the page; the V waits for the last one.
        const due = Math.min(ORDER.length, Math.floor(p * NAME.length + 1e-6));
        while (lightsOn < due) ignite(ORDER[lightsOn++], quick || skipped);
        if (!quick && p > 0.8 && now > nextBlip) {
          blip();
          nextBlip = now + 260 + Math.random() * 420;
        }

        const pct = Math.round(p * 100);
        if (pct !== shown) {
          shown = pct;
          counter.textContent = String(pct).padStart(3, '0');
        }
        if (target >= 1 && p >= 1) build();
      }
      // Smoke at half the frame rate is plenty; slower devices get a third.
      if (frame++ % every === 0) {
        const t0 = performance.now();
        drawSmoke(now / 1000);
        cost = cost * 0.85 + (performance.now() - t0) * 0.15;
        every = cost > 5 ? 3 : 2;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      removeSkip();
      window.removeEventListener('resize', onResize);
      flickers.forEach((f) => f.kill());
      ctx.revert();
    };
  }, [variant]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] cursor-default select-none overflow-hidden" aria-hidden="true">
      {/* The room: smoke lit by the sign. The iris opens a hole in it. */}
      <div data-bg className="absolute inset-0 bg-soot">
        <canvas data-smoke className="absolute inset-0 h-full w-full" />
      </div>

      <p
        data-tagline
        className="wd absolute inset-x-0 top-1/2 whitespace-nowrap text-center text-[0.64rem] font-[560] uppercase tracking-[0.22em] text-pale [--wd:75] sm:text-[0.72rem] sm:tracking-[0.34em] md:text-meta"
      >
        Silence Feels Louder <span className="mx-2 text-signal">●</span> Out now
      </p>

      <div data-corner className="wd absolute bottom-6 left-[var(--pad)] text-[0.68rem] font-[560] uppercase tracking-[0.3em] text-ash [--wd:75] md:bottom-8">
        {skipHint}
      </div>
      <div data-corner className="wd tabular absolute bottom-6 right-[var(--pad)] text-[0.68rem] font-[560] uppercase tracking-[0.3em] text-pale [--wd:75] md:bottom-8">
        <span className="mr-2 text-signal">●</span>
        <span data-count>000</span>
      </div>

      {/* The sign. It ends exactly as the masthead, letter for letter. */}
      <div
        data-sign
        className="display absolute left-0 top-0 whitespace-nowrap pb-[0.04em] leading-[0.8] will-change-transform"
        style={{ '--glow': 1 } as React.CSSProperties}
      >
        {NAME.map((ch, i) => (
          <span key={i} className="relative inline-block">
            <span data-tube style={{ color: '#2a0f10', WebkitTextStroke: '0.012em rgba(229,16,28,0.22)' }}>
              {ch}
            </span>
            <span data-lit className="absolute inset-0" style={{ opacity: 0, color: NEON, textShadow: GLOW }}>
              {ch}
            </span>
          </span>
        ))}
      </div>

      <div data-flash className="pointer-events-none absolute inset-0 bg-bone opacity-0" />
      <div data-grain className="grain" />
    </div>
  );
}
