'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';

/**
 * A short introduction video that costs the page nothing until it is wanted.
 *
 * Until the visitor presses play, only a small poster picture is on the page:
 * the video file is not requested at all. After the press it plays with the
 * browser's own controls, and the file (small, with its index at the front)
 * starts straight away rather than after a full download.
 */
export function IntroVideo({
  src,
  poster,
  playLabel,
  title,
  width = 576,
  height = 1024,
}: {
  readonly src: string;
  readonly poster: string;
  readonly playLabel: string;
  readonly title: string;
  readonly width?: number;
  readonly height?: number;
}) {
  const [started, setStarted] = useState(false);

  return (
    <div
      className="relative mx-auto w-full max-w-[19rem] overflow-hidden rounded-[1.75rem] border-[6px] border-ramp-neutral-900 bg-black shadow-elev-4"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {started ? (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video
          src={src}
          poster={poster}
          title={title}
          controls
          autoPlay
          playsInline
          preload="auto"
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt="" width={width} height={height} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={() => setStarted(true)}
            aria-label={playLabel}
            className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-moderate hover:bg-black/30 focus-visible:outline-3 focus-visible:outline-white focus-visible:outline-offset-[-6px]"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-sun text-ramp-neutral-900 shadow-elev-3">
              <Play size={28} className="icon ms-1" fill="currentColor" aria-hidden="true" />
            </span>
          </button>
        </>
      )}
    </div>
  );
}
