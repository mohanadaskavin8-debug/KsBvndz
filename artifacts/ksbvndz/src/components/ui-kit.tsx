import { Pause, Play } from 'lucide-react';

/** Primary action for sound. Red appears only while something is playing. */
export function PlayButton({
  playing,
  onClick,
  label,
  className = '',
}: {
  playing: boolean;
  onClick: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={playing}
      className={`group inline-flex h-12 items-center gap-3 bg-bone pl-4 pr-5 text-meta font-semibold text-soot transition-colors hover:bg-white ${className}`}
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
      </span>
      <span>{label}</span>
      {playing && <span className="live-dot ml-1" aria-hidden="true" />}
    </button>
  );
}

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
