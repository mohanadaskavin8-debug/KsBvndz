import { ALBUM, ALBUM_MINUTES, TRACKS } from '@/data/site';
import { usePlayer } from '@/components/player/PlayerProvider';
import { LoudText } from '@/components/player/LoudText';
import { PlayButton } from '@/components/ui-kit';

export function Album() {
  const player = usePlayer();
  const { current, playing } = player;

  const playLabel = playing ? 'Pause' : current ? `Resume ${current.title}` : 'Play previews';

  return (
    <section id="album" aria-label={`${ALBUM.title}, the album`} className="relative bg-soot">
      <div className="mx-auto grid max-w-[1680px] gap-14 px-[var(--pad)] py-24 md:py-32 lg:grid-cols-12 lg:gap-10">
        {/* ── Listening room ─────────────────────────────────────────── */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-20">
            <div className="relative w-[min(64%,32svh,400px)] min-w-[220px]">
              <div
                className="absolute inset-[4%] transition-transform duration-[1400ms] ease-out-quint"
                style={{ transform: current ? 'translateX(46%)' : 'translateX(0%)' }}
                aria-hidden="true"
              >
                <div
                  className={`vinyl relative h-full w-full rounded-full ${current ? 'spin' : ''}`}
                  style={{ animationPlayState: playing ? 'running' : 'paused' }}
                >
                  <img
                    src={ALBUM.cover}
                    alt=""
                    className="absolute left-1/2 top-1/2 h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover"
                  />
                  <span className="absolute left-1/2 top-1/2 h-[3%] w-[3%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-soot" />
                </div>
              </div>
              <img
                src={ALBUM.cover}
                alt={`${ALBUM.title} cover art`}
                width={600}
                height={600}
                className="relative z-10 aspect-square w-full object-cover shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]"
              />
            </div>

            <div className="@container mt-8">
              <LoudText
                as="h2"
                label={ALBUM.title}
                lines={['Silence', 'feels', 'louder']}
                className="display text-[clamp(2.75rem,min(17cqw,10svh),8.5rem)] text-bone"
                lineClassName="leading-[0.84]"
              />
            </div>

            <dl className="mt-6 grid max-w-md grid-cols-2 gap-x-8 gap-y-4 text-meta sm:grid-cols-4 sm:gap-x-6">
              <div>
                <dt className="text-pale">Tracks</dt>
                <dd className="tabular mt-0.5 font-semibold">{TRACKS.length}</dd>
              </div>
              <div>
                <dt className="text-pale">Runtime</dt>
                <dd className="tabular mt-0.5 font-semibold">{ALBUM_MINUTES} min</dd>
              </div>
              <div>
                <dt className="text-pale">Released</dt>
                <dd className="mt-0.5 font-semibold">{ALBUM.released}</dd>
              </div>
              <div>
                <dt className="text-pale">Label</dt>
                <dd className="mt-0.5 font-semibold">Streameum</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <PlayButton playing={playing} onClick={() => player.toggle()} label={playLabel} />
              <a
                href={ALBUM.saveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center border border-bone/30 px-5 text-meta font-semibold transition-colors hover:border-bone hover:bg-bone hover:text-soot"
              >
                Save album
              </a>
            </div>
          </div>
        </div>

        {/* ── Tracklist ──────────────────────────────────────────────── */}
        <div className="lg:col-span-7 lg:pt-2">
          <div className="flex items-baseline justify-between border-b border-smoke pb-4">
            <h3 className="text-lead font-semibold">
              Tracklist
            </h3>
            <p className="text-meta text-pale">30-second previews. Pick a track to listen.</p>
          </div>

          <ol>
            {TRACKS.map((track) => {
              const isCurrent = current?.num === track.num;
              const isPlaying = isCurrent && playing;
              return (
                <li key={track.num}>
                  <button
                    type="button"
                    onClick={() => player.toggle(track.num)}
                    aria-pressed={isPlaying}
                    aria-label={`${isPlaying ? 'Pause' : 'Play'} ${track.title}${track.features.length ? ` with ${track.features.join(' and ')}` : ''}`}
                    className={`group relative grid w-full grid-cols-[2.25rem_1fr_auto] items-center gap-3 border-b border-smoke py-3.5 text-left transition-colors sm:grid-cols-[3rem_1fr_auto] sm:gap-4 md:py-4 ${
                      isCurrent ? 'bg-ember' : 'hover:bg-ember/70'
                    }`}
                  >
                    <span
                      className={`absolute inset-y-0 left-0 w-[2px] origin-top transition-transform duration-500 ${
                        isPlaying ? 'scale-y-100 bg-signal' : isCurrent ? 'scale-y-100 bg-bone' : 'scale-y-0 bg-bone'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="tabular flex justify-center text-meta text-pale" aria-hidden="true">
                      {isCurrent ? (
                        <span className={`eq flex h-3.5 items-end gap-[3px] ${isPlaying ? '' : 'is-paused'}`}>
                          <span className="h-full" />
                          <span className="h-full" />
                          <span className="h-full" />
                        </span>
                      ) : (
                        String(track.num).padStart(2, '0')
                      )}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`display hover-widen wd block truncate text-[clamp(1.35rem,2.1vw,2rem)] leading-[1] [--wd:82] group-hover:[--wd:118] group-focus-visible:[--wd:118] ${
                          isCurrent ? 'font-[760] text-bone' : 'font-[600] text-bone/85 group-hover:text-bone'
                        }`}
                      >
                        {track.title}
                      </span>
                      {track.features.length > 0 && (
                        <span className="mt-1 block truncate text-meta text-pale">with {track.features.join(' and ')}</span>
                      )}
                    </span>
                    <span className="tabular pr-1 text-meta text-pale sm:pr-3">{track.duration}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
