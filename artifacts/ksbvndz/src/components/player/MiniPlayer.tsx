import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { ALBUM, TRACKS } from '@/data/site';
import { usePlayer } from './PlayerProvider';
import { LoudText } from './LoudText';
import { formatTime } from '@/components/ui-kit';

export function MiniPlayer() {
  const reduce = useReducedMotion();
  const { current, playing, time, duration, toggle, next, prev, seek, close } = usePlayer();
  const pct = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          key="mini-player"
          role="region"
          aria-label="Now playing"
          className="fixed inset-x-0 bottom-0 z-[65] px-2 pb-2 sm:px-[var(--pad)] sm:pb-4 lg:inset-x-auto lg:right-[var(--pad)] lg:w-[560px] lg:px-0"
          initial={reduce ? { opacity: 0 } : { y: '120%' }}
          animate={reduce ? { opacity: 1 } : { y: '0%' }}
          exit={reduce ? { opacity: 0 } : { y: '120%' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mx-auto flex max-w-[1100px] items-center gap-3 border border-smoke bg-soot/90 p-2 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:gap-5 sm:p-3">
            <img src={ALBUM.cover} alt="" width={56} height={56} className="h-12 w-12 shrink-0 object-cover sm:h-14 sm:w-14" />

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                {playing && <span className="live-dot shrink-0" aria-hidden="true" />}
                <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,black_85%,transparent)]">
                  <LoudText
                    key={current.num}
                    lines={[current.title]}
                    label={`${current.title}, track ${current.num} of ${TRACKS.length}`}
                    className="display block text-[20px] leading-none sm:text-[26px]"
                    axis={{ wdth: [72, 125], wght: [520, 900] }}
                  />
                </div>
              </div>
              <div className="mt-1.5 flex items-center gap-3 text-meta text-pale">
                <span className="tabular hidden w-9 shrink-0 sm:block">{formatTime(time)}</span>
                <input
                  type="range"
                  className="seek"
                  min={0}
                  max={duration || 30}
                  step={0.1}
                  value={Math.min(time, duration || 30)}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label="Seek within preview"
                  aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
                  style={{ '--p': `${pct}%` } as React.CSSProperties}
                />
                <span className="tabular hidden w-9 shrink-0 text-right sm:block">{formatTime(duration)}</span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={prev}
                className="hidden h-10 w-10 items-center justify-center text-pale transition-colors hover:text-bone sm:flex"
                aria-label="Previous track"
              >
                <SkipBack className="h-4 w-4 fill-current" />
              </button>
              <button
                type="button"
                onClick={() => toggle()}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-bone text-soot transition-transform hover:scale-105 active:scale-95"
                aria-label={playing ? 'Pause' : 'Play'}
              >
                {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
              </button>
              <button
                type="button"
                onClick={next}
                className="flex h-10 w-10 items-center justify-center text-pale transition-colors hover:text-bone"
                aria-label="Next track"
              >
                <SkipForward className="h-4 w-4 fill-current" />
              </button>
              <button
                type="button"
                onClick={close}
                className="flex h-10 w-10 items-center justify-center text-pale transition-colors hover:text-bone"
                aria-label="Close player"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
