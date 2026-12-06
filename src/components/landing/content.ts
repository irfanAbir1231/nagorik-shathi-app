/**
 * Landing-page content that is not translated copy.
 *
 * EVERYTHING here is a placeholder until real data and consent exist:
 *  - story photos are stock images (public/landing/stories), not real users;
 *  - metric values are illustrative and the page says so.
 * Replace the values here (and the files in /public) and nothing else changes.
 */

export const STORIES = [
  { id: 1, src: '/landing/stories/s1.webp' },
  { id: 2, src: '/landing/stories/s2.webp' },
  { id: 3, src: '/landing/stories/s3.webp' },
  { id: 4, src: '/landing/stories/s4.webp' },
] as const;

/** Placeholder impact figures. `programmes` is overridden with the live database count. */
export const METRICS = {
  people: 25000,
  districts: 38,
  savingsCrore: 120,
  guides: 18000,
  languages: 2,
} as const;

export type AppSlideId = 'nagorik' | 'blood' | 'sanket';

/** Accent gradient per app. Dark enough on the left for white text. */
export const APP_GRADIENTS: Record<AppSlideId, string> = {
  nagorik: 'linear-gradient(115deg, rgb(33 74 117) 0%, rgb(51 104 160) 72%, rgb(76 134 182) 100%)',
  blood: 'linear-gradient(115deg, rgb(110 20 38) 0%, rgb(166 38 62) 70%, rgb(204 76 96) 100%)',
  sanket: 'linear-gradient(115deg, rgb(38 34 92) 0%, rgb(72 62 150) 70%, rgb(112 98 190) 100%)',
};

/** What the scrolling band names: the kinds of support Nagorik Shathi helps people find. */
export const TICKER: readonly { readonly bn: string; readonly en: string }[] = [
  { bn: 'বৃত্তি ও শিক্ষা', en: 'Scholarships and education' },
  { bn: 'চিকিৎসা', en: 'Healthcare' },
  { bn: 'ভাতা ও সামাজিক সহায়তা', en: 'Allowances and social support' },
  { bn: 'কৃষি', en: 'Agriculture' },
  { bn: 'ব্যবসা ও উদ্যোগ', en: 'Business and enterprise' },
  { bn: 'আইনি সহায়তা', en: 'Legal aid' },
  { bn: 'কাজ ও প্রশিক্ষণ', en: 'Work and training' },
  { bn: 'দুর্যোগ সহায়তা', en: 'Disaster support' },
];
