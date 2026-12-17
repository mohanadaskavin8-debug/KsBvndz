import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { TRACKS, type Track } from '@/data/site';

/**
 * One audio element for the whole site. The album previews route through a
 * Web Audio analyser so the type can react to what is actually playing.
 * Only one sound plays at a time: the film and the previews pause each other
 * through the `ksb:audio` window event.
 */

type Player = {
  current: Track | null;
  playing: boolean;
  time: number;
  duration: number;
  play: (num: number) => void;
  toggle: (num?: number) => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  seek: (t: number) => void;
  close: () => void;
  /** Fills `out` with 0–1 band levels. Returns false when nothing is audible. */
  readLevels: (out: Float32Array) => boolean;
};

const PlayerContext = createContext<Player | null>(null);

const BANDS = 32;

export const AUDIO_EVENT = 'ksb:audio';
export type AudioOwner = 'player' | 'film';

export function claimAudio(owner: AudioOwner) {
  window.dispatchEvent(new CustomEvent<AudioOwner>(AUDIO_EVENT, { detail: owner }));
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const binsRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const graphFailed = useRef(false);

  const [currentNum, setCurrentNum] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(30);

  const current = useMemo(() => TRACKS.find((t) => t.num === currentNum) ?? null, [currentNum]);
  const currentRef = useRef<number | null>(null);
  currentRef.current = currentNum;
  const playingRef = useRef(false);
  playingRef.current = playing;

  const ensureGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || ctxRef.current || graphFailed.current) return;
    try {
      const AC: typeof AudioContext | undefined =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) throw new Error('No Web Audio');
      const ctx = new AC();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;
      analyser.minDecibels = -95;
      analyser.maxDecibels = -20;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      binsRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    } catch {
      graphFailed.current = true;
    }
  }, []);

  const play = useCallback(
    (num: number) => {
      const audio = audioRef.current;
      const track = TRACKS.find((t) => t.num === num);
      if (!audio || !track) return;
      ensureGraph();
      void ctxRef.current?.resume();
      if (currentRef.current !== num) {
        audio.src = track.src;
        audio.load();
        setCurrentNum(num);
        setTime(0);
      }
      claimAudio('player');
      void audio.play().catch(() => setPlaying(false));
    },
    [ensureGraph],
  );

  const pause = useCallback(() => audioRef.current?.pause(), []);

  const toggle = useCallback(
    (num?: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      const target = num ?? currentRef.current ?? 1;
      if (target === currentRef.current && !audio.paused) audio.pause();
      else play(target);
    },
    [play],
  );

  const next = useCallback(() => {
    const n = currentRef.current ?? 0;
    play(n >= TRACKS.length ? 1 : n + 1);
  }, [play]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const n = currentRef.current ?? 1;
    play(n <= 1 ? TRACKS.length : n - 1);
  }, [play]);

  const seek = useCallback((t: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(t)) return;
    audio.currentTime = t;
    setTime(t);
  }, []);

  const close = useCallback(() => {
    audioRef.current?.pause();
    setCurrentNum(null);
    setTime(0);
  }, []);

  // Analysis runs once per frame into 32 log-spaced bands, shared by every
  // reader. Each band is normalised against its own slow-moving floor and
  // ceiling, so the letters move with the music rather than sitting pinned.
  const bands = useRef({
    vals: new Float32Array(BANDS),
    lo: new Float32Array(BANDS).fill(1),
    hi: new Float32Array(BANDS).fill(0),
    at: 0,
  });

  const analyse = useCallback(() => {
    const analyser = analyserRef.current;
    const bins = binsRef.current;
    const b = bands.current;
    const now = performance.now();
    if (now - b.at < 12) return;
    b.at = now;

    if (!analyser || !bins) {
      // No analyser (old browser): a soft synthetic pulse keeps the idea legible.
      const t = now / 1000;
      for (let i = 0; i < BANDS; i++) {
        b.vals[i] = 0.4 + 0.35 * Math.sin(t * 5.3 + i * 0.5) * Math.sin(t * 1.7 + i * 0.2);
      }
      return;
    }

    analyser.getByteFrequencyData(bins);
    const lo = 2;
    const hi = 170;
    for (let i = 0; i < BANDS; i++) {
      const a = Math.floor(lo * Math.pow(hi / lo, i / BANDS));
      const z = Math.max(a + 1, Math.floor(lo * Math.pow(hi / lo, (i + 1) / BANDS)));
      let sum = 0;
      for (let k = a; k < z; k++) sum += bins[k];
      const x = sum / (z - a) / 255;
      b.lo[i] = x < b.lo[i] ? x : b.lo[i] + (x - b.lo[i]) * 0.012;
      b.hi[i] = x > b.hi[i] ? x : b.hi[i] + (x - b.hi[i]) * 0.012;
      const rel = (x - b.lo[i]) / Math.max(0.12, b.hi[i] - b.lo[i]);
      const abs = (x - 0.35) / 0.6;
      const v = 0.72 * rel + 0.28 * abs;
      b.vals[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }, []);

  const readLevels = useCallback(
    (out: Float32Array) => {
      if (!playingRef.current) return false;
      analyse();
      const vals = bands.current.vals;
      const n = out.length;
      for (let j = 0; j < n; j++) {
        const pos = n === 1 ? 0 : (j / (n - 1)) * (BANDS - 1);
        const i = Math.floor(pos);
        const f = pos - i;
        out[j] = vals[i] * (1 - f) + (vals[Math.min(BANDS - 1, i + 1)] ?? 0) * f;
      }
      return true;
    },
    [analyse],
  );

  // Pause previews when the film takes over.
  useEffect(() => {
    const onClaim = (e: Event) => {
      if ((e as CustomEvent<AudioOwner>).detail !== 'player') audioRef.current?.pause();
    };
    window.addEventListener(AUDIO_EVENT, onClaim);
    return () => window.removeEventListener(AUDIO_EVENT, onClaim);
  }, []);

  const value = useMemo<Player>(
    () => ({ current, playing, time, duration, play, toggle, pause, next, prev, seek, close, readLevels }),
    [current, playing, time, duration, play, toggle, pause, next, prev, seek, close, readLevels],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          const n = currentRef.current;
          if (n && n < TRACKS.length) play(n + 1);
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 30)}
      />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
