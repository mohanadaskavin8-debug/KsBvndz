import { useCallback, useLayoutEffect, useState } from 'react';
import { Intro } from '@/components/Intro';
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

function shouldSkipIntro() {
  if (typeof window === 'undefined') return true;
  if (prefersReducedMotion()) return true;
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
}

export default function Home() {
  const [ready, setReady] = useState(shouldSkipIntro);

  useLayoutEffect(() => {
    if (ready) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);
    return () => lockScroll(false);
    // Only on first mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* private mode */
    }
    lockScroll(false);
    setReady(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  return (
    <PlayerProvider>
      <a
        href="#album"
        className="sr-only z-[110] bg-bone px-4 py-2 text-meta font-semibold text-soot focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to the album
      </a>

      {!ready && <Intro onComplete={finishIntro} />}

      <div className="grain" aria-hidden="true" />

      <Navigation ready={ready} />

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
