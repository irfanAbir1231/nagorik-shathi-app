import { ArrowRight, Sparkles } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from '@/i18n/navigation';
import { parallax } from '@/components/motion/reveal';

/**
 * Three photos with one slanted corner each, and a turning round badge that
 * opens Nagorik Shathi. The slant is a clip-path on top of the rounded corners.
 */

const SHAPES = {
  // Slanted top-left corner.
  a: '[clip-path:polygon(18%_0,100%_0,100%_100%,0_100%,0_18%)]',
  // Slanted bottom-left corner.
  b: '[clip-path:polygon(0_0,100%_0,100%_100%,16%_100%,0_84%)]',
  // Slanted top-right corner.
  c: '[clip-path:polygon(0_0,84%_0,100%_16%,100%_100%,0_100%)]',
} as const;

export interface CollagePhoto {
  readonly src: string;
  /** Empty for decorative pictures. */
  readonly alt?: string;
  /** CSS object-position, to keep the face in frame when the box crops the picture. */
  readonly position?: string;
}

function Shot({
  photo,
  className,
  shape,
  style,
}: {
  readonly photo: CollagePhoto;
  readonly className: string;
  readonly shape: string;
  readonly style?: CSSProperties;
}) {
  return (
    <div style={style} className={`px-hero absolute overflow-hidden rounded-[1.75rem] bg-ramp-neutral-200 shadow-elev-2 ${shape} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        alt={photo.alt ?? ''}
        width={700}
        height={466}
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover"
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
    </div>
  );
}

export function HeroCollage({
  photos,
  badgeText,
  href,
}: {
  readonly photos: readonly [CollagePhoto, CollagePhoto, CollagePhoto];
  readonly badgeText: string;
  readonly href: string;
}) {
  return (
    <div className="relative mx-auto aspect-[1/0.95] w-full max-w-[34rem] lg:max-w-[clamp(20rem,calc((100svh_-_15rem)/0.95),34rem)]">
      <Shot photo={photos[0]} shape={SHAPES.b} style={parallax(-30)} className="start-0 top-[16%] h-[62%] w-[44%]" />
      <Shot photo={photos[1]} shape={SHAPES.a} style={parallax(-70)} className="end-0 top-0 h-[48%] w-[53%]" />
      <Shot photo={photos[2]} shape={SHAPES.c} style={parallax(-15)} className="end-0 bottom-0 h-[48%] w-[53%]" />

      <Link
        href={href}
        aria-label={badgeText}
        style={parallax(-110)}
        className="px-hero absolute start-[26%] top-[58%] flex h-28 w-28 items-center justify-center rounded-full bg-surface-brand shadow-elev-3 focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2 md:h-32 md:w-32"
      >
        <svg viewBox="0 0 120 120" className="badge-spin absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <path id="badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
          </defs>
          {/* textLength spreads one copy of the words evenly around the whole circle (2π·44 ≈ 276). */}
          <text className="fill-white" fontSize="11" fontWeight="600">
            <textPath href="#badge-circle" textLength="270" lengthAdjust="spacing">{`${badgeText} • `}</textPath>
          </text>
        </svg>
        <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-accent-sun text-ramp-neutral-900">
          <ArrowRight size={22} className="icon" aria-hidden="true" />
        </span>
      </Link>

      <Sparkles size={34} style={parallax(-150)} className="px-hero icon absolute bottom-[6%] start-[40%] text-accent-sun drop-shadow" aria-hidden="true" />
    </div>
  );
}
