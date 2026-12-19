import Lenis from 'lenis';
import { cancelFrame, frame, type FrameData } from 'framer-motion';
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

  // Run the scroll at the start of framer-motion's frame, before it measures.
  // Every scroll-linked effect (framer's and GSAP's) then reads the same
  // position in the same frame, instead of some of them lagging one behind.
  const tick = (data: FrameData) => lenis?.raf(data.timestamp);
  frame.read(tick, true);
  gsap.ticker.lagSmoothing(0);

  // Hover effects pause while the wheel turns (see .is-wheeling in index.css).
  const root = document.documentElement;
  let wheelTimer = 0;
  const onWheel = () => {
    root.classList.add('is-wheeling');
    window.clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(() => root.classList.remove('is-wheeling'), 200);
  };
  window.addEventListener('wheel', onWheel, { passive: true });

  return () => {
    window.removeEventListener('wheel', onWheel);
    window.clearTimeout(wheelTimer);
    root.classList.remove('is-wheeling');
    cancelFrame(tick);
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
