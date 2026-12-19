import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

import heroVideo from '@assets/hero-bg.mp4';
import heroAmbient from '@assets/hero-ambient.mp4';
import heroPoster from '@assets/hero-poster.jpg';

import { ALBUM, SOCIALS, TRACKS } from '@/data/site';
import { usePlayer } from '@/components/player/PlayerProvider';
import { LoudText } from '@/components/player/LoudText';
import { PlayButton } from '@/components/ui-kit';

export function Hero({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const ambientRef = useRef<HTMLVideoElement>(null);
  const artRef = useRef<HTMLVideoElement>(null);
  const player = usePlayer();

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const dim = useTransform(scrollYProgress, [0, 0.9], [0, 0.85]);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-40%']);

  useEffect(() => {
    const videos = [ambientRef.current, artRef.current].filter(Boolean) as HTMLVideoElement[];
    if (reduce || videos.length === 0) return;
    // React doesn't render the muted attribute; Safari checks it for autoplay.
    videos.forEach((v) => {
      v.muted = true;
      v.defaultMuted = true;
      v.setAttribute('muted', '');
    });
    let visible = true;
    const attempt = () => visible && videos.forEach((v) => v.play().catch(() => {}));
    attempt();
    const onInteract = () => attempt();
    window.addEventListener('pointerdown', onInteract, { once: true });
    // Stop decoding both videos once the hero has scrolled away.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) attempt();
      else videos.forEach((v) => v.pause());
    });
    if (section.current) io.observe(section.current);
    return () => {
      window.removeEventListener('pointerdown', onInteract);
      io.disconnect();
    };
  }, [reduce]);

  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  const isAlbumPlaying = player.playing && player.current !== null;

  return (
    <section id="top" ref={section} className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-soot">
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={reduce ? undefined : { scale: mediaScale, y: mediaY }}
      >
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.14 }}
          animate={{ scale: ready || reduce ? 1 : 1.14 }}
          transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <video
            ref={ambientRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={heroAmbient}
            autoPlay={!reduce}
            muted
            loop
            playsInline
            preload="auto"
            tabIndex={-1}
            aria-hidden="true"
          />
          {/* Dims the room. A layer on top costs less than a filter on the video. */}
          <div className="absolute inset-0 bg-black/[0.38]" aria-hidden="true" />
          {/* Phones: lift the art clear of the copy when the screen is short. */}
          <div className="absolute inset-0 flex items-start justify-center pt-[max(6rem,min((100svh-100vw)/2,100svh-100vw-18rem))] md:items-center md:pt-0">
            <div
              className="aspect-square w-[min(100vw,100svh)]"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent, black 8%, black 92%, transparent), linear-gradient(to bottom, transparent, black 8%, black 92%, transparent)',
                maskComposite: 'intersect',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent, black 8%, black 92%, transparent), linear-gradient(to bottom, transparent, black 8%, black 92%, transparent)',
                WebkitMaskComposite: 'source-in',
              }}
            >
              <video
                ref={artRef}
                className="h-full w-full object-cover"
                src={heroVideo}
                poster={heroPoster}
                autoPlay={!reduce}
                muted
                loop
                playsInline
                preload="auto"
                tabIndex={-1}
                aria-hidden="true"
              />
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.ul {...enter(0.8)} className="absolute right-[var(--pad)] top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-5 md:flex" aria-label="KsBvndz elsewhere">
        {SOCIALS.map((s) => (
          <li key={s.name}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.name}
              className="block text-pale transition-colors hover:text-bone"
            >
              <s.icon size={18} />
            </a>
          </li>
        ))}
      </motion.ul>

      {/* Legibility: a low scrim where the copy sits, and a scroll-linked dim. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[68%] bg-gradient-to-t from-soot from-25% via-soot/80 to-transparent md:h-[55%] md:from-0% md:via-soot/60" />
      <motion.div className="pointer-events-none absolute inset-0 bg-soot" style={{ opacity: reduce ? 0 : dim }} />

      <motion.div
        className="absolute inset-x-0 bottom-0 z-10 px-[var(--pad)] pb-8 md:pb-12"
        style={reduce ? undefined : { y: copyY }}
      >
        <div className="flex items-end justify-between gap-8">
          <div className="max-w-full">
            <motion.div {...enter(0.35)}>
              <LoudText
                as="h1"
                label={`KsBvndz, ${ALBUM.title}`}
                lines={['Silence feels', 'louder']}
                className="display text-[min(6rem,8.2vw,calc((100vw-2*var(--pad))/10.4))] text-bone"
                lineClassName="leading-[0.86]"
                axis={{ wdth: [62, 125], wght: [260, 900] }}
              />
            </motion.div>
            <motion.p {...enter(0.5)} className="mt-5 max-w-[34ch] text-body text-pale">
              The new album. {TRACKS.length} tracks, out now. Press play and watch it get louder.
            </motion.p>
            <motion.div {...enter(0.62)} className="mt-6 flex flex-wrap items-center gap-3">
              <PlayButton
                playing={isAlbumPlaying}
                onClick={() => player.toggle()}
                label={isAlbumPlaying ? 'Pause' : player.current ? 'Resume preview' : 'Play previews'}
              />
              <a
                href={ALBUM.saveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center border border-bone/30 px-5 text-meta font-semibold text-bone transition-colors hover:border-bone hover:bg-bone hover:text-soot"
              >
                Save album
              </a>
            </motion.div>
          </div>


        </div>
      </motion.div>
    </section>
  );
}
