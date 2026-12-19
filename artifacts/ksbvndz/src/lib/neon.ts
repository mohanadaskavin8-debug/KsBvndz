import type { CSSProperties } from 'react';

/**
 * His wordmark: KSBVNDZ in condensed, wide-tracked red neon, the way his
 * original logo and the Car Dink Pt. 2 cover set it. Shared by the intro's
 * sign and the masthead so one hands over to the other exactly.
 */
export const NEON_RED = '#ff4b3e';
export const NEON_FONT = { wdth: 62, wght: 620 } as const;

/** Letter spacing in em. A little tighter on phones so the letters stay big. */
export const neonTracking = (viewportWidth: number) => (viewportWidth < 600 ? 0.22 : 0.3);

/** The glow scales with the type (em) and fades with --glow (0 to 1). */
export const NEON_GLOW = [
  '0 0 0.03em rgba(255,176,166,calc(0.9*var(--glow,1)))',
  '0 0 0.1em rgba(255,48,36,calc(0.95*var(--glow,1)))',
  '0 0 0.32em rgba(229,16,28,calc(0.8*var(--glow,1)))',
  '0 0 0.85em rgba(229,16,28,calc(0.5*var(--glow,1)))',
].join(', ');

export const neonLetter: CSSProperties = {
  color: NEON_RED,
  textShadow: NEON_GLOW,
};

export const neonFont: CSSProperties = {
  fontVariationSettings: `'wdth' ${NEON_FONT.wdth}`,
  fontWeight: NEON_FONT.wght,
};
