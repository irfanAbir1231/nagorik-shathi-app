'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCarousel } from './useCarousel';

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
  /** A boxed notice, for statements that must not be missed (for example a disclaimer). */
  readonly note?: string;
  /** The phone(s), already built on the server. */
  readonly stage: ReactNode;
  /** Store badge, when the app has one. */
  readonly action?: ReactNode;
}

export interface AppSliderLabels {
  readonly region: string;
  readonly prev: string;
  readonly next: string;
  readonly pause: string;
  readonly play: string;
  readonly goTo: readonly string[];
}

/** How long each app stays on screen before the next slides in. */
const AUTOPLAY_MS = 1500;

/**
 * Full-screen app showcase: one app per screen, side by side on a scroll-snap
 * track. Native swipe and trackpad scrolling work with no JS; the buttons, dots
 * and autoplay just drive `scrollTo`.
 */
export function AppSlider({ slides, labels }: { readonly slides: readonly AppSlide[]; readonly labels: AppSliderLabels }) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  // Keyboard focus pauses autoplay. Mouse hover does not: a visitor scrolling
  // down with the pointer already over the section would never see it start.
  const [focused, setFocused] = useState(false);
  // Autoplay runs only while the section is on screen, so a visitor who scrolls
  // down to it meets the first app, not one that has already moved on.
  const [inView, setInView] = useState(false);
  const { index, setIndex, paused, togglePaused } = useCarousel({
    count: slides.length,
    intervalMs: AUTOPLAY_MS,
    hold: focused || !inView,
  });
  const lastScrolled = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setInView(visible);
        // Out of sight: go back to the first app, ready for the next visit.
        if (!visible) setIndex(0);
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [setIndex]);

  // Index → scroll position (autoplay, buttons, dots).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const left = index * el.clientWidth;
    if (Math.abs(el.scrollLeft - left) > 4) {
      el.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }, [index]);

  // Scroll position → index (the visitor swiped).
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    window.clearTimeout(lastScrolled.current);
    lastScrolled.current = window.setTimeout(() => {
      const i = Math.round(el.scrollLeft / el.clientWidth);
      if (i !== index) setIndex(i);
    }, 90);
  };

  const go = (i: number) => setIndex((i + slides.length) % slides.length);

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label={labels.region}
      className="relative"
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <article
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${slides.length}: ${slide.name}`}
            aria-hidden={i !== index}
            // `inert` keeps off-screen slides out of the tab order.
            {...(i !== index ? { inert: true } : {})}
            className="flex min-h-[100svh] w-full shrink-0 snap-center items-center px-4 py-20 md:px-5"
            style={{ backgroundImage: slide.gradient }}
          >
            <div className="mx-auto grid w-full max-w-content items-center gap-10 lg:grid-cols-2">
              <div className="min-w-0 text-white">
                <p className="inline-flex rounded-pill bg-white/15 px-4 py-1.5 type-label-md text-accent-sun">{slide.eyebrow}</p>
                <h2 className="type-display-sm mt-4 lg:type-display-lg">{slide.name}</h2>
                {slide.tagline ? <p className="type-heading-sm mt-3 text-white/90">{slide.tagline}</p> : null}
                <p className="type-body-lg mt-3 max-w-text text-white/80">{slide.body}</p>
                {slide.extra ? <Fragment key="extra">{slide.extra}</Fragment> : null}
                {slide.chips && slide.chips.length > 0 ? (
                  <ul className="mt-5 flex max-w-text flex-wrap gap-2">
                    {slide.chips.map((chip) => (
                      <li key={chip} className="rounded-pill bg-white/15 px-3 py-1 type-label-md">
                        {chip}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {slide.facts ? <p className="mt-3 max-w-text type-body-md text-white/80">{slide.facts}</p> : null}
                {slide.note ? (
                  <p className="mt-3 max-w-text rounded-lg border border-white/25 bg-black/15 px-4 py-3 type-body-md">{slide.note}</p>
                ) : null}
                {slide.action ? <div key="action" className="mt-6">{slide.action}</div> : null}
              </div>
              <Fragment key="stage">{slide.stage}</Fragment>
            </div>
          </article>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-pill bg-black/40 px-3 py-1.5 backdrop-blur">
          <button type="button" aria-label={labels.prev} onClick={() => go(index - 1)} className={ctl}>
            <ChevronLeft size={20} className="icon" aria-hidden="true" />
          </button>
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              aria-label={labels.goTo[i]}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className="flex h-8 w-8 items-center justify-center focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-0"
            >
              <span className={`block h-2.5 rounded-pill transition-all duration-moderate ${i === index ? 'w-7 bg-accent-sun' : 'w-2.5 bg-white/60'}`} />
            </button>
          ))}
          <button type="button" aria-label={labels.next} onClick={() => go(index + 1)} className={ctl}>
            <ChevronRight size={20} className="icon" aria-hidden="true" />
          </button>
          <button type="button" aria-label={paused ? labels.play : labels.pause} onClick={togglePaused} className={ctl}>
            {paused ? <Play size={18} className="icon" aria-hidden="true" /> : <Pause size={18} className="icon" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}

const ctl =
  'flex h-10 w-10 items-center justify-center rounded-pill text-white hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2';
