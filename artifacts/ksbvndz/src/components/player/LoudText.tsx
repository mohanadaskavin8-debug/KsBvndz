import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { usePlayer } from './PlayerProvider';

type Axis = { wdth: [number, number]; wght: [number, number] };

const DEFAULT_AXIS: Axis = { wdth: [62, 125], wght: [200, 900] };

/**
 * Text whose letters widen and thicken with the playing preview, one
 * frequency band per letter (bass on the left, treble on the right).
 * In silence the letters settle back to their narrowest, lightest cut.
 */
export function LoudText({
  lines,
  className = '',
  lineClassName = '',
  axis = DEFAULT_AXIS,
  as: Tag = 'span',
  label,
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  axis?: Axis;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
  label?: string;
}) {
  const { playing, readLevels } = usePlayer();
  const reduce = useReducedMotion();
  const letters = useRef<HTMLSpanElement[]>([]);
  letters.current = [];

  const count = lines.reduce((n, l) => n + l.replace(/\s/g, '').length, 0);
  const values = useRef(new Float32Array(count));
  const levels = useRef(new Float32Array(count));
  if (values.current.length !== count) {
    values.current = new Float32Array(count);
    levels.current = new Float32Array(count);
  }

  const [w0, w1] = axis.wdth;
  const [g0, g1] = axis.wght;

  useEffect(() => {
    const apply = (i: number, v: number) => {
      const el = letters.current[i];
      if (!el) return;
      el.style.fontVariationSettings = `'wdth' ${(w0 + (w1 - w0) * v).toFixed(1)}`;
      el.style.fontWeight = (g0 + (g1 - g0) * v).toFixed(0);
    };

    if (reduce) {
      for (let i = 0; i < count; i++) apply(i, playing ? 0.55 : 0);
      return;
    }

    let raf = 0;
    const loop = () => {
      const audible = readLevels(levels.current);
      let moving = false;
      for (let i = 0; i < count; i++) {
        const target = audible ? levels.current[i] : 0;
        const cur = values.current[i];
        const next = cur + (target - cur) * (target > cur ? 0.5 : 0.1);
        values.current[i] = next;
        if (next > 0.002) moving = true;
        apply(i, next);
      }
      if (audible || moving) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, readLevels, reduce, count, w0, w1, g0, g1]);

  let index = 0;
  return (
    <Tag className={className} aria-label={label ?? lines.join(' ')}>
      {lines.map((line, li) => (
        <span key={li} className={`block whitespace-nowrap ${lineClassName}`} aria-hidden="true">
          {line.split('').map((ch, ci) => {
            if (/\s/.test(ch)) return <span key={ci}>&nbsp;</span>;
            const i = index++;
            return (
              <span
                key={ci}
                ref={(el) => {
                  if (el) letters.current[i] = el;
                }}
                className="loud-letter"
                style={{ fontVariationSettings: `'wdth' ${w0}`, fontWeight: g0 }}
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
