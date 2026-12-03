import type { ReactNode } from 'react';

/** A CSS-only phone (see `.phone-3d` in globals.css). Children are the screen. */
export function Phone({ className, children }: { readonly className: string; readonly children: ReactNode }) {
  return (
    <div className={`phone-3d ${className}`}>
      <div className="phone-screen">
        <div className="phone-statusbar" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

export function PhoneShot({ src, alt }: { readonly src: string; readonly alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={640} height={1351} loading="lazy" decoding="async" />
  );
}
