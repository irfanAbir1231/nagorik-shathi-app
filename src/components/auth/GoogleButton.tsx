'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * "Continue with Google", using Google Identity Services. The ID token it
 * returns is addressed to the same Web client ID the app asks for, so both are
 * verified by the same server route and reach the same account.
 *
 * Google draws the button, in an iframe from accounts.google.com (see the CSP in
 * next.config.ts). The site's address must be listed under "Authorised
 * JavaScript origins" for the client ID in Google Cloud.
 */

const SCRIPT = 'https://accounts.google.com/gsi/client';

interface GoogleIdentity {
  initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

let loading: Promise<GoogleIdentity> | null = null;

/** `hl` on the script is what fixes the language of Google's button. */
function loadGoogle(locale: string): Promise<GoogleIdentity> {
  loading ??= new Promise<GoogleIdentity>((resolve, reject) => {
    if (window.google) return resolve(window.google.accounts.id);
    const script = document.createElement('script');
    script.src = `${SCRIPT}?hl=${locale}`;
    script.async = true;
    script.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error('Google unavailable')));
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error('Google unavailable'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

export function GoogleButton({
  clientId,
  locale,
  onToken,
  unavailableText,
}: {
  readonly clientId: string;
  readonly locale: 'bn' | 'en';
  readonly onToken: (idToken: string) => void;
  readonly unavailableText: string;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    callback.current = onToken;
  }, [onToken]);

  useEffect(() => {
    let cancelled = false;
    loadGoogle(locale)
      .then((google) => {
        const element = holder.current;
        if (cancelled || !element) return;
        google.initialize({ client_id: clientId, callback: (r) => callback.current(r.credential) });
        element.replaceChildren();
        google.renderButton(element, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          logo_alignment: 'center',
          locale,
          // Google accepts 200 to 400 px.
          width: Math.max(200, Math.min(400, element.offsetWidth)),
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [clientId, locale]);

  if (failed) return <p className="type-body-md text-center text-text-secondary">{unavailableText}</p>;
  return <div ref={holder} className="flex min-h-11 w-full justify-center" />;
}
