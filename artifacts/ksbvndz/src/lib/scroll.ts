import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

let lenis: Lenis | null = null;

export const NAV_OFFSET = 0;

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Start smooth scrolling. Returns a cleanup function. */
export function startSmoothScroll() {
  if (prefersReducedMotion()) return () => {};

  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.5, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  if (document.documentElement.classList.contains('is-locked')) lenis.stop();
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

const easing = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function scrollToTarget(target: string | number | HTMLElement, opts: { immediate?: boolean } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset: NAV_OFFSET, duration: opts.immediate ? 0 : 1.6, easing, immediate: opts.immediate });
    return;
  }
  const behavior: ScrollBehavior = 'auto';
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + NAV_OFFSET, behavior });
}

export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle('is-locked', locked);
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
}
