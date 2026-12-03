import { getTranslations } from 'next-intl/server';
import {
  Accessibility, BadgeCheck, Ear, Eye, Hammer, HandHeart, Landmark, Languages, Lock, Quote, Scale,
  SearchCheck, Target, TrendingUp, Users, Wallet, Globe2,
} from 'lucide-react';

/**
 * The organisation's own story: mission and vision, motto, goals, process and
 * values. Wording lives in the message catalogue (landing.*) so both languages
 * stay in step. These are draft statements for the initiative to confirm.
 */

/** The two-circle mark that introduces each section label. */
export function Mark({ onDark = false }: { readonly onDark?: boolean }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-0.5">
      <span className="h-3.5 w-3.5 rounded-full bg-accent-sun ring-1 ring-ramp-neutral-300" />
      <span className={`h-3.5 w-2 rounded-e-full ${onDark ? 'bg-white' : 'bg-surface-brand'}`} />
    </span>
  );
}

export function Heading({
  id,
  eyebrow,
  title,
  onDark = false,
}: {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly onDark?: boolean;
}) {
  return (
    <div className="text-center">
      <p className={`inline-flex items-center gap-2 type-label-lg ${onDark ? 'text-white' : 'text-text-primary'}`}>
        <Mark onDark={onDark} />
        {eyebrow}
      </p>
      <h2 id={id} className={`type-display-sm mx-auto mt-3 max-w-text ${onDark ? 'text-white' : 'text-text-primary'}`}>
        {title}
      </h2>
    </div>
  );
}

export async function MissionSection() {
  const t = await getTranslations('landing');
  const cards = [
    { icon: Target, label: t('missionLabel'), text: t('missionText') },
    { icon: Eye, label: t('visionLabel'), text: t('visionText') },
  ];
  return (
    <section id="mission" aria-labelledby="mission-title" className="scroll-mt-20 px-4 py-14 md:px-5 lg:py-20">
      <div className="mx-auto max-w-content">
        <Heading id="mission-title" eyebrow={t('missionEyebrow')} title={t('missionHeading')} />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {cards.map(({ icon: Icon, label, text }) => (
            <article key={label} className="rounded-xl border border-stroke-subtle bg-surface p-6 shadow-elev-1 md:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-surface-brand text-accent-sun">
                <Icon size={24} className="icon" aria-hidden="true" />
              </span>
              <h3 className="type-heading-md mt-4 text-text-primary">{label}</h3>
              <p className="type-body-lg mt-2 text-text-secondary">{text}</p>
            </article>
          ))}
        </div>

        <figure className="relative mt-5 overflow-hidden rounded-xl bg-surface-brand px-6 py-10 text-center text-white md:px-12 md:py-14">
          <Quote size={56} className="icon absolute start-6 top-4 text-white/10" aria-hidden="true" />
          <figcaption className="inline-flex items-center gap-2 type-label-lg text-accent-sun">
            <Mark onDark />
            {t('mottoLabel')}
          </figcaption>
          <blockquote className="type-display-sm mx-auto mt-3 max-w-text">{t('mottoText')}</blockquote>
        </figure>
      </div>
    </section>
  );
}

const GOAL_ICONS = [BadgeCheck, Scale, Wallet, SearchCheck, Globe2, TrendingUp] as const;

export async function GoalsSection() {
  const t = await getTranslations('landing');
  return (
    <section id="goals" aria-labelledby="goals-title" className="scroll-mt-20 px-4 py-14 md:px-5 lg:py-20">
      <div className="mx-auto max-w-content">
        <Heading id="goals-title" eyebrow={t('goalsEyebrow')} title={t('goalsTitle')} />
        <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {GOAL_ICONS.map((Icon, i) => (
            <li key={i} className="flex gap-4 rounded-xl border border-stroke-subtle bg-surface p-5 shadow-elev-1">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pill bg-accent-sun text-ramp-neutral-900">
                <Icon size={24} className="icon" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="type-heading-sm text-text-primary">{t(`goal${i + 1}Title`)}</h3>
                <p className="type-body-md mt-1 text-text-secondary">{t(`goal${i + 1}Body`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEP_ICONS = [Ear, SearchCheck, Hammer, TrendingUp] as const;

export async function ProcessSection() {
  const t = await getTranslations('landing');
  return (
    <section id="process" aria-labelledby="process-title" className="scroll-mt-20 bg-surface px-4 py-14 md:px-5 lg:py-20">
      <div className="mx-auto max-w-content">
        <Heading id="process-title" eyebrow={t('processEyebrow')} title={t('processTitle')} />
        <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEP_ICONS.map((Icon, i) => (
            <li key={i} className="relative rounded-xl bg-canvas p-6">
              <span aria-hidden="true" className="absolute end-4 top-3 type-display-sm text-ramp-neutral-200">
                {i + 1}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-surface-brand text-accent-sun">
                <Icon size={24} className="icon" aria-hidden="true" />
              </span>
              <h3 className="type-heading-sm mt-4 text-text-primary">{t(`step${i + 1}Name`)}</h3>
              <p className="type-body-md mt-1 text-text-secondary">{t(`step${i + 1}Text`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const VALUE_ICONS = [Users, HandHeart, Lock, Landmark, Accessibility, Languages] as const;

export async function ValuesSection() {
  const t = await getTranslations('landing');
  return (
    <section id="values" aria-labelledby="values-title" className="scroll-mt-20 bg-surface-brand px-4 py-14 text-white md:px-5 lg:py-20">
      <div className="mx-auto max-w-content">
        <Heading id="values-title" eyebrow={t('valuesEyebrow')} title={t('valuesTitle')} onDark />
        <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {VALUE_ICONS.map((Icon, i) => (
            <li key={i} className="rounded-xl border border-white/20 bg-white/5 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-pill bg-accent-sun text-ramp-neutral-900">
                <Icon size={22} className="icon" aria-hidden="true" />
              </span>
              <h3 className="type-heading-sm mt-4">{t(`value${i + 1}Title`)}</h3>
              <p className="type-body-md mt-1 text-white/80">{t(`value${i + 1}Body`)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function WorkIntro() {
  const t = await getTranslations('landing');
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-20 bg-canvas px-4 pb-10 pt-14 md:px-5 lg:pt-20">
      <div className="mx-auto max-w-content">
        <Heading id="work-title" eyebrow={t('workEyebrow')} title={t('workTitle')} />
        <p className="type-body-lg mx-auto mt-4 max-w-text text-center text-text-secondary">{t('workBody')}</p>
      </div>
    </section>
  );
}
