'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Pause, Play, PhoneCall } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { revealDelay } from '@/components/motion/reveal';

/**
 * "No smartphone? Just dial." A phone plays the USSD flow like a short video:
 * each screen appears, digits type themselves in, and the step list beside it
 * follows along. Any step can be picked by hand, the loop can be paused (it
 * moves for more than five seconds), and people who ask for less motion get a
 * still phone they step through themselves.
 *
 * The screen text is real text, not part of the picture, so it stays sharp at
 * any size and reads correctly to a screen reader. The dimmed dialer behind it
 * is the only image.
 */

type Screen = {
  /** Lines of the USSD message, shown exactly as the network sends them. */
  readonly lines: readonly string[];
  /** What the citizen types before pressing Send; absent on a final message. */
  readonly typed?: string;
};

const SCREENS: readonly Screen[] = [
  {
    lines: ['Shebar Janala', '1. New programmes for me', '2. Check my benefit status', '3. Report an issue', '4. My issue reports'],
    typed: '1',
  },
  { lines: ['Enter your National ID number to see programmes you can apply for:'], typed: '1234567890' },
  {
    lines: [
      'You can apply for 3 new programmes:',
      '1. Old Age Allowance',
      '2. Agricultural Input Assistance',
      '3. Community Clinic Care',
      '',
      'Reply with a number for details.',
    ],
    typed: '1',
  },
  {
    lines: ['Old Age Allowance', 'Amount: TK 600 per month', 'Apply at your Union Parishad with your National ID.', 'Deadline: 2026-12-31'],
  },
  {
    lines: ['Programme: Old Age Allowance (active)', 'Last paid: TK 600 on 2026-11-05', 'Next scheduled: TK 600 on 2026-12-05'],
  },
  { lines: ['Report submitted. Reference: A1B2C3D4. It will be reviewed by your union.'] },
];

const STEP_KEYS = ['ussdStep1', 'ussdStep2', 'ussdStep3', 'ussdStep4', 'ussdStep5', 'ussdStep6'] as const;

/** How long each screen stays, including the time to type into it. */
const STEP_MS = 5200;
/** The "USSD code running…" pause a real phone shows between screens. */
const RUNNING_MS = 650;
const TYPE_START_MS = 900;
const TYPE_EVERY_MS = 110;

export function UssdShowcase() {
  const t = useTranslations('landing');
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const screen = SCREENS[step]!;
  const typed = screen.typed ?? '';
  const moving = playing && !held && inView && !reduced;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReduced(query.matches);
      if (query.matches) setPlaying(false);
    };
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Each new screen: a short "running" pause, then the digits type in.
  useEffect(() => {
    if (reduced) {
      setRunning(false);
      setTypedCount(typed.length);
      return;
    }
    setTypedCount(0);
    setRunning(true);
    const timers: number[] = [window.setTimeout(() => setRunning(false), RUNNING_MS)];
    for (let i = 1; i <= typed.length; i += 1) {
      timers.push(window.setTimeout(() => setTypedCount(i), TYPE_START_MS + i * TYPE_EVERY_MS));
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [step, typed, reduced]);

  // Advance while playing. The timer restarts whenever the step changes, so a
  // step picked by hand also gets its full time on screen.
  useEffect(() => {
    if (!moving) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % SCREENS.length), STEP_MS);
    return () => window.clearTimeout(id);
  }, [moving, step]);

  const final = screen.typed === undefined;

  return (
    <section
      ref={rootRef}
      id="ussd"
      aria-labelledby="ussd-title"
      className="scroll-mt-20 bg-surface px-4 py-14 md:px-5 lg:py-20"
    >
      <div className="mx-auto grid max-w-content items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        {/* ------------------------------------------------------------ text */}
        <div className="reveal min-w-0 lg:order-1">
          <p className="inline-flex items-center gap-2 rounded-pill bg-surface-brand-subtle px-4 py-1.5 type-label-md text-text-brand">
            <PhoneCall size={18} className="icon" aria-hidden="true" />
            {t('ussdEyebrow')}
          </p>
          <h2 id="ussd-title" className="type-display-sm mt-4 text-text-primary">{t('ussdTitle')}</h2>
          <p className="type-body-lg mt-4 max-w-text text-text-secondary">{t('ussdBody')}</p>

          <ol
            className="mt-8 flex max-w-xl flex-col gap-1"
            onMouseEnter={() => setHeld(true)}
            onMouseLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            {STEP_KEYS.map((key, i) => {
              const active = i === step;
              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-current={active ? 'step' : undefined}
                    onClick={() => setStep(i)}
                    className={cn(
                      'relative flex min-h-14 w-full items-center gap-4 overflow-hidden rounded-lg px-4 py-3 text-start',
                      'focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2',
                      active ? 'bg-surface-brand-subtle' : 'hover:bg-surface-sunken',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-pill type-label-lg tabular',
                        active ? 'bg-surface-brand text-text-on-brand' : 'bg-ramp-neutral-100 text-text-secondary',
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className={cn('type-body-lg', active ? 'text-text-primary' : 'text-text-secondary')}>{t(key)}</span>
                    {active && !reduced ? (
                      <span
                        key={`${step}-${moving}`}
                        aria-hidden="true"
                        className="ussd-progress absolute inset-x-0 bottom-0 h-[3px] origin-left bg-surface-brand rtl:origin-right"
                        style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: moving ? 'running' : 'paused' }}
                      />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-pill border border-stroke px-5 type-label-lg text-text-primary hover:bg-surface-sunken focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
          >
            {playing ? <Pause size={18} className="icon" aria-hidden="true" /> : <Play size={18} className="icon" aria-hidden="true" />}
            {playing ? t('ussdPause') : t('ussdPlay')}
          </button>
        </div>

        {/* ----------------------------------------------------------- phone */}
        <figure
          aria-label={t('ussdPhoneLabel')}
          style={revealDelay(1, 150)}
          className="reveal mx-auto w-[min(100%,19rem)] shrink-0 rounded-[2.6rem] bg-ramp-neutral-900 p-2.5 shadow-elev-3 ring-1 ring-black/40 lg:order-2 lg:w-[20.5rem]"
        >
          <div
            className="relative aspect-[853/1844] overflow-hidden rounded-[2.1rem] bg-black [container-type:inline-size]"
            style={{ fontFamily: 'Roboto, "Segoe UI", system-ui, sans-serif' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/app/ussd-dialer.webp" alt="" aria-hidden="true" className="absolute inset-x-0 top-0 w-full" />
            <div aria-hidden="true" className="absolute inset-x-0 top-[30%] h-[16%] bg-gradient-to-b from-transparent to-black" />

            {running ? (
              <div className="absolute inset-x-[6%] top-1/2 -translate-y-1/2 rounded-[5cqw] bg-[#262626] px-[6cqw] py-[6cqw] text-[#e8e8e8]">
                <div className="flex items-center gap-[4cqw] text-[4.4cqw]">
                  <span aria-hidden="true" className="h-[6cqw] w-[6cqw] animate-spin rounded-full border-[0.7cqw] border-[#0a84ff] border-t-transparent" />
                  USSD code running…
                </div>
              </div>
            ) : (
              <div
                key={step}
                className="ussd-sheet absolute inset-x-0 bottom-0 flex min-h-[57%] flex-col rounded-t-[7cqw] bg-[#262626] px-[8cqw] pb-[9cqw] pt-[7cqw] text-[#e8e8e8]"
              >
                <p className="text-center text-[5cqw] font-medium text-white">Carrier info</p>
                <div className="mb-[8cqw] mt-[6cqw] text-[4.5cqw] leading-[1.38]">
                  {screen.lines.map((line, i) => (line === '' ? <br key={i} /> : <p key={i}>{line}</p>))}
                </div>

                {final ? (
                  <div className="mt-auto flex justify-center pt-[10cqw]">
                    <span className="flex h-[12cqw] w-[78%] items-center justify-center rounded-full bg-[#0a84ff] text-[4.8cqw] font-medium text-white">
                      OK
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="mt-auto flex h-[13cqw] items-center rounded-[4.5cqw] border-[0.6cqw] border-[#1a7cf5] bg-[#2e2e2e] px-[4.5cqw] text-[4.8cqw] text-white">
                      <span className="tabular-nums">{typed.slice(0, typedCount)}</span>
                      <span aria-hidden="true" className="ussd-caret ms-[0.3cqw] inline-block h-[6cqw] w-[0.5cqw] bg-[#1a7cf5]" />
                    </div>
                    <div className="mt-[5cqw] grid grid-cols-2 gap-[4cqw] text-[4.8cqw] font-medium">
                      <span className="flex h-[12cqw] items-center justify-center rounded-full bg-[#3a3a3a] text-[#e8e8e8]">Cancel</span>
                      <span
                        className={cn(
                          'flex h-[12cqw] items-center justify-center rounded-full bg-[#0a84ff] text-white transition-transform duration-150',
                          typed.length > 0 && typedCount === typed.length && !reduced && 'ussd-press',
                        )}
                      >
                        Send
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </figure>
      </div>
    </section>
  );
}
