'use client';

import { useEffect } from 'react';

/**
 * Reveals `.reveal` elements once, as they first scroll into view.
 *
 * Content is only hidden after this runs (it adds `reveal-ready` to <html>), so
 * a page without JavaScript, or before hydration, shows everything. Elements
 * already above the viewport (a reload halfway down the page, a jump to an
 * anchor) are revealed at once, so nothing is left invisible behind the reader.
 * With reduced motion requested, nothing is hidden at all.
 */
export function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const root = document.documentElement;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const above = entry.boundingClientRect.bottom < 0;
          if (entry.isIntersecting || above) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );

    const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-revealed)'));
    root.classList.add('reveal-ready');
    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
      targets.forEach((el) => el.classList.add('is-revealed'));
    };
  }, []);

  return null;
}
