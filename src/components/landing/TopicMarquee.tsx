'use client';

import { useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';

/**
 * One row of cards that slides slowly from right to left, then loops.
 *
 * It stops while the pointer or keyboard focus is on it, and the visitor can
 * pause it with the button (WCAG 2.2.2). The second copy only makes the loop
 * seamless: it is hidden from assistive tech and cannot take focus. With
 * reduced motion the CSS shows one scrollable row and does not animate.
 */
export function TopicMarquee({
  children,
  footer,
  labels,
}: {
  readonly children: ReactNode;
  /** Shown under the row, beside the pause button. */
  readonly footer: ReactNode;
  readonly labels: { readonly pause: string; readonly play: string };
}) {
  const [paused, setPaused] = useState(false);

  return (
    <>
      <div className="cards-viewport [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <div className="cards-track" data-paused={paused}>
          <ul className="flex shrink-0 gap-5 pe-5">{children}</ul>
          <ul aria-hidden="true" inert className="cards-copy flex shrink-0 gap-5 pe-5">
            {children}
          </ul>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-3">
        {footer}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? labels.play : labels.pause}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-stroke-default bg-surface text-text-secondary shadow-elev-1 hover:bg-surface-brand-subtle focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
        >
          {paused ? <Play size={18} className="icon" aria-hidden="true" /> : <Pause size={18} className="icon" aria-hidden="true" />}
        </button>
      </div>
    </>
  );
}
