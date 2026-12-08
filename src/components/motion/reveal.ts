import type { CSSProperties } from 'react';

/** Staggers a `.reveal` element inside a list: each item starts a little after the one before. */
export function revealDelay(index: number, stepMs = 80): CSSProperties {
  return { '--reveal-delay': `${index * stepMs}ms` } as CSSProperties;
}

/** Parallax distance for a `.px-*` element, in pixels; negative moves against the scroll. */
export function parallax(px: number): CSSProperties {
  return { '--px': `${px}px` } as CSSProperties;
}

/** Delay for a `.hero-in` element, so the hero settles in one part after another. */
export function heroDelay(ms: number): CSSProperties {
  return { '--d': `${ms}ms` } as CSSProperties;
}
