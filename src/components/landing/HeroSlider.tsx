'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCarousel } from './useCarousel';

export interface HeroSlide {
  readonly src: string;
  readonly name: string;
  readonly place: string;
  readonly text: string;
}

export interface HeroSliderLabels {
  readonly region: string;
  readonly prev: string;
  readonly next: string;
  readonly pause: string;
  readonly play: string;
  /** Already has the slide number filled in: index → label. */
  readonly goTo: readonly string[];
  readonly note: string;
}

/** Crossfading user stories for the hero. */
export function HeroSlider({ slides, labels }: { readonly slides: readonly HeroSlide[]; readonly labels: HeroSliderLabels }) {
  const [hover, setHover] = useState(false);
  const { index, setIndex, paused, togglePaused } = useCarousel({ count: slides.length, intervalMs: 6000, hold: hover });
  const go = (i: number) => setIndex((i + slides.length) % slides.length);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={labels.region}
      className="relative overflow-hidden rounded-2xl bg-ramp-neutral-900 shadow-elev-4"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') go(index - 1);
        if (event.key === 'ArrowRight') go(index + 1);
      }}
    >
      <div className="relative aspect-[4/3] w-full">
        {slides.map((slide, i) => (
          <figure
            key={slide.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${slides.length}`}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-[700ms] motion-reduce:transition-none ${i === index ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.src}
              alt=""
              width={1400}
              height={933}
              className="h-full w-full object-cover"
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/80 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 p-4 pb-14 text-white md:p-6 md:pb-16">
              <p className="type-body-lg">“{slide.text}”</p>
              <p className="type-label-md mt-2 text-accent-sun">
                {slide.name} · {slide.place}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3 md:px-5">
        <div className="flex items-center gap-1">
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              aria-label={labels.goTo[i]}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className="flex h-8 w-8 items-center justify-center focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-0"
            >
              <span className={`block h-2.5 rounded-pill transition-all duration-moderate ${i === index ? 'w-7 bg-accent-sun' : 'w-2.5 bg-white/60'}`} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {[
            { label: paused ? labels.play : labels.pause, icon: paused ? Play : Pause, onClick: togglePaused },
            { label: labels.prev, icon: ChevronLeft, onClick: () => go(index - 1) },
            { label: labels.next, icon: ChevronRight, onClick: () => go(index + 1) },
          ].map(({ label, icon: Icon, onClick }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={onClick}
              className="flex h-10 w-10 items-center justify-center rounded-pill bg-black/40 text-white hover:bg-black/60 focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <Icon size={20} className="icon" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only">{labels.note}</p>
    </div>
  );
}
