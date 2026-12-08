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

    const seen = new Set<Element>();
    const watch = (scope: ParentNode) => {
      scope.querySelectorAll('.reveal:not(.is-revealed)').forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        observer.observe(el);
      });
    };

    root.classList.add('reveal-ready');
    watch(document);

    // Parts of a page that stream in later (behind Suspense) are picked up too,
    // so nothing is hidden without an observer to reveal it.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches('.reveal:not(.is-revealed)') && !seen.has(node)) {
            seen.add(node);
            observer.observe(node);
          }
          watch(node);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      root.classList.remove('reveal-ready');
      seen.forEach((el) => el.classList.add('is-revealed'));
    };
  }, []);

  return null;
}
