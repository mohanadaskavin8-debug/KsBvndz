import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Intro, type IntroVariant } from '@/components/Intro';
import { Navigation } from '@/components/Navigation';
import { Hero } from '@/components/Hero';
import { Album } from '@/components/Album';
import { Film } from '@/components/Film';
import { Story } from '@/components/Story';
import { Timeline } from '@/components/Timeline';
import { Releases } from '@/components/Releases';
import { Photos } from '@/components/Photos';
import { Booking, Footer } from '@/components/Booking';
import { PlayerProvider } from '@/components/player/PlayerProvider';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { lockScroll, prefersReducedMotion, ScrollTrigger } from '@/lib/scroll';

const INTRO_KEY = 'ksb:intro-seen';

/** The whole build-up on the first visit, a short version on a refresh, none for reduced motion. */
function introVariant(): IntroVariant | null {
  if (typeof window === 'undefined' || prefersReducedMotion()) return null;
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1' ? 'short' : 'full';
  } catch {
    return 'full';
  }
}

type Phase = 'intro' | 'reveal' | 'done';

export default function Home() {
  const [variant] = useState(introVariant);
  const [phase, setPhase] = useState<Phase>(variant ? 'intro' : 'done');
  const [introMounted, setIntroMounted] = useState(variant !== null);
  const ready = phase !== 'intro';

  useLayoutEffect(() => {
    if (!variant) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);
    return () => lockScroll(false);
    // Only on first mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const revealPage = useCallback(() => setPhase('reveal'), []);

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* private mode */
    }
    lockScroll(false);
    setPhase('done');
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  // Keep the intro's copy of the name on screen until the masthead has taken over.
  useEffect(() => {
    if (phase !== 'done' || !introMounted) return;
    const id = window.setTimeout(() => setIntroMounted(false), 150);
    return () => window.clearTimeout(id);
  }, [phase, introMounted]);

  return (
    <PlayerProvider>
      <a
        href="#album"
        className="sr-only z-[110] bg-bone px-4 py-2 text-meta font-semibold text-soot focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to the album
      </a>

      {introMounted && variant && <Intro variant={variant} onReveal={revealPage} onComplete={finishIntro} />}

      <div className="grain" aria-hidden="true" />

      <Navigation ready={ready} markReady={phase === 'done'} handoff={variant !== null} />

      <main>
        <Hero ready={ready} />
        <Album />
        <Film />
        <Story />
        <Timeline />
        <Releases />
        <Photos />
        <Booking />
      </main>

      <Footer />
      <MiniPlayer />
    </PlayerProvider>
  );
}
