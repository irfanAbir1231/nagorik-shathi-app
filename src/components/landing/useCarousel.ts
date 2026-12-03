'use client';

import { useEffect, useState } from 'react';

/**
 * Index + autoplay for a carousel.
 *
 * Autoplay is off when the visitor prefers reduced motion, while they hover or
 * focus the carousel (`hold`), or after they press pause (WCAG 2.2.2: anything
 * moving for more than five seconds needs a way to stop it).
 */
export function useCarousel({ count, intervalMs, hold }: { count: number; intervalMs: number; hold: boolean }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const playing = !paused && !reduced;

  useEffect(() => {
    if (!playing || hold || count < 2) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, hold, count, intervalMs, index]);

  return { index, setIndex, paused: paused || reduced, togglePaused: () => setPaused((p) => !p), reduced };
}
