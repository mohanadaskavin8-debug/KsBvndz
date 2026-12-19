import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Play } from 'lucide-react';
import { useCinematic } from '@/hooks/use-media-query';
import { AUDIO_EVENT, claimAudio, type AudioOwner } from '@/components/player/PlayerProvider';
import { YOUTUBE_URL } from '@/data/site';

const SRC = `${import.meta.env.BASE_URL}blue-green.mp4`;
const POSTER = `${import.meta.env.BASE_URL}blue-green-poster.jpg`;

export function Film() {
  const cinematic = useCinematic();
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  // The window opens from a small frame to the full screen. It is a scaled box
  // with the picture counter-scaled inside it rather than a clip-path, so the
  // browser only composites it instead of repainting the video every frame.
  const frameX = useTransform(scrollYProgress, [0, 0.55], [0.52, 1]);
  const frameY = useTransform(scrollYProgress, [0, 0.55], [0.64, 1]);
  const mediaScale = useTransform(scrollYProgress, [0, 0.55], [1.25, 1]);
  const mediaX = useTransform(() => mediaScale.get() / frameX.get());
  const mediaY = useTransform(() => mediaScale.get() / frameY.get());
  const titleOpacity = useTransform(scrollYProgress, [0.45, 0.62], [0, 1]);

  useEffect(() => {
    const onClaim = (e: Event) => {
      if ((e as CustomEvent<AudioOwner>).detail !== 'film') video.current?.pause();
    };
    window.addEventListener(AUDIO_EVENT, onClaim);
    return () => window.removeEventListener(AUDIO_EVENT, onClaim);
  }, []);

  const start = () => {
    const v = video.current;
    if (!v) return;
    setStarted(true);
    v.muted = false;
    claimAudio('film');
    void v.play().catch(() => setPlaying(false));
  };

  const frame = (
    <>
      <video
        ref={video}
        className="h-full w-full bg-soot object-cover"
        src={SRC}
        poster={POSTER}
        preload="none"
        playsInline
        controls={started}
        onPlay={() => {
          setPlaying(true);
          claimAudio('film');
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        aria-label="Blue & Green, official video by KsBvndz and LUVEMRACKZ"
      />
      {!playing && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-soot/80 via-soot/10 to-soot/20" />
      )}
      {!started && (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 flex items-center justify-center"
          aria-label="Play Blue & Green, official video, with sound"
        >
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-bone text-soot transition-transform duration-500 ease-out-quint group-hover:scale-110 md:h-32 md:w-32">
            <Play className="ml-1 h-7 w-7 fill-current md:h-9 md:w-9" />
          </span>
        </button>
      )}
    </>
  );

  const caption = (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <h2 className="display wd text-[min(10.5rem,9.4vw,calc((100vw-2*var(--pad))/9))] font-[820] [--wd:112]">Blue &amp; Green</h2>
        <p className="mt-4 text-body text-pale">KsBvndz and LUVEMRACKZ. Official video, from Silence Feels Louder.</p>
      </div>
      <a
        href={YOUTUBE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="sweep pointer-events-auto pb-0.5 text-meta font-semibold"
      >
        More on YouTube
      </a>
    </div>
  );

  if (!cinematic) {
    return (
      <section id="film" className="bg-soot px-[var(--pad)] py-20 md:py-28">
        <div className="relative aspect-video w-full overflow-hidden">{frame}</div>
        <div className="mt-8">{caption}</div>
      </section>
    );
  }

  return (
    <section id="film" ref={section} className="relative h-[240vh] bg-soot">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div className="absolute inset-0 overflow-hidden will-change-transform" style={{ scaleX: frameX, scaleY: frameY }}>
          <motion.div className="absolute inset-0 will-change-transform" style={{ scaleX: mediaX, scaleY: mediaY }}>
            {frame}
          </motion.div>
        </motion.div>
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-0 px-[var(--pad)] pb-10"
          style={{ opacity: playing ? 0 : titleOpacity }}
        >
          {caption}
        </motion.div>
      </div>
    </section>
  );
}
