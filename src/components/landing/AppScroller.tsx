'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * The apps, one per screenful of scrolling.
 *
 * Where there is room, the section is pinned (see `.apps-scroll` in globals.css)
 * and the page's own scrolling decides which app is on screen: nothing is
 * hijacked, the scrollbar, wheel, touch and keyboard all behave normally. After
 * the last app the section un-pins and the page carries on. On small or short
 * screens, or when the visitor prefers less motion, the apps are just stacked.
 */

/** KEEP in step with the media query on `.apps-scroll` in globals.css. */
const PINNED_QUERY = '(min-width: 905px) and (min-height: 780px) and (prefers-reduced-motion: no-preference)';

export interface AppSlide {
  readonly id: string;
  readonly name: string;
  readonly eyebrow: string;
  readonly tagline: string;
  readonly body: string;
  readonly gradient: string;
  readonly extra?: ReactNode;
  /** Short labels shown as pills under the description (plain data, rendered here). */
  readonly chips?: readonly string[];
  /** A line of small print under the pills. */
  readonly facts?: string;
  /** A boxed notice for statements that must not be missed (for example a disclaimer). */
  readonly note?: string;
  /** The phones, already built on the server. */
  readonly stage: ReactNode;
  /** Store badge or availability pill. */
  readonly action: ReactNode;
}

export interface AppScrollerLabels {
  readonly region: string;
  readonly goTo: readonly string[];
  readonly scrollHint: string;
}

export function AppScroller({ slides, labels }: { readonly slides: readonly AppSlide[]; readonly labels: AppScrollerLabels }) {
  const outer = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [index, setIndex] = useState(0);

  // Is there room to pin?
  useEffect(() => {
    const query = window.matchMedia(PINNED_QUERY);
    const update = () => setPinned(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Pinned: scroll position -> which app.
  useEffect(() => {
    if (!pinned) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = outer.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      setIndex(Math.round(progress * (slides.length - 1)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pinned, slides.length]);

  const goTo = (i: number) => {
    const el = outer.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const travel = rect.height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + rect.top + (i / (slides.length - 1)) * travel, behavior: 'smooth' });
  };

  return (
    <section aria-label={labels.region} className="apps-scroll" style={{ ['--apps-n' as string]: slides.length }} ref={outer}>
      <div className="apps-stage">
        {slides.map((slide, i) => {
          // Before the script runs, only the first app is "active"; the stacked layout ignores this.
          const active = pinned ? i === index : i === 0;
          return (
            <article
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${slides.length}: ${slide.name}`}
              data-active={active}
              // Pinned: the apps that are not showing must not be reachable.
              {...(pinned && !active ? { inert: true, 'aria-hidden': true } : {})}
              className="apps-slide"
              style={{ backgroundImage: slide.gradient }}
            >
              <div className="mx-auto grid w-full max-w-content items-center gap-8 lg:grid-cols-2 lg:gap-10">
                <div className="min-w-0 text-white">
                  <p className="inline-flex rounded-pill bg-white/15 px-4 py-1.5 type-label-md text-accent-sun">{slide.eyebrow}</p>
                  <h2 className="type-display-sm mt-4 lg:type-display-lg">{slide.name}</h2>
                  {slide.tagline ? <p className="type-heading-sm mt-3 text-white/90">{slide.tagline}</p> : null}
                  <p className="type-body-lg mt-3 max-w-text text-white/80">{slide.body}</p>
                  {slide.extra}
                  <SlideDetails chips={slide.chips} facts={slide.facts} note={slide.note} />
                  <div className="mt-6">{slide.action}</div>
                </div>
                {slide.stage}
              </div>
            </article>
          );
        })}

        {pinned ? (
          <>
            <ol className="absolute end-5 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1" aria-label={labels.region}>
              {slides.map((slide, i) => (
                <li key={slide.id}>
                  <button
                    type="button"
                    aria-label={labels.goTo[i]}
                    aria-current={i === index}
                    onClick={() => goTo(i)}
                    className="flex h-8 w-8 items-center justify-center focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-0"
                  >
                    <span className={`block w-2.5 rounded-pill transition-all duration-moderate ${i === index ? 'h-7 bg-accent-sun' : 'h-2.5 bg-white/60'}`} />
                  </button>
                </li>
              ))}
            </ol>
            {index < slides.length - 1 ? (
              <p aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex items-center justify-center gap-1.5 type-label-md text-white/80">
                {labels.scrollHint}
                <ChevronDown size={18} className="icon motion-safe:animate-bounce" />
              </p>
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  );
}

/** Pills, small print and a boxed notice under an app's description. */
function SlideDetails({ chips, facts, note }: { readonly chips?: readonly string[]; readonly facts?: string; readonly note?: string }) {
  if (!chips?.length && !facts && !note) return null;
  return (
    <div className="mt-5 flex max-w-text flex-col gap-3">
      {chips?.length ? (
        <ul className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li key={chip} className="rounded-pill bg-white/15 px-3 py-1 type-label-md">
              {chip}
            </li>
          ))}
        </ul>
      ) : null}
      {facts ? <p className="type-body-md text-white/80">{facts}</p> : null}
      {note ? <p className="rounded-lg border border-white/25 bg-black/15 px-4 py-3 type-body-md">{note}</p> : null}
    </div>
  );
}
