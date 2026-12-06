/**
 * Landing-page content that is not translated copy.
 *
 * Placeholders until real data exists: the metric values are illustrative and
 * the page says so. The collage's joined-hands picture is stock.
 * Replace the values here (and the files in /public) and nothing else changes.
 */

/** Photos of people using the apps, as supplied by the team. `position` keeps the face in frame when a box crops the picture. */
export const USER_PHOTOS = {
  youngMan: { src: '/landing/users/young-man.webp', position: '50% 30%' },
  olderMan: { src: '/landing/users/older-man.webp', position: '62% 35%' },
} as const;

/** A generic stock picture (joined hands): the one image in the collage that is not a user. */
export const COMMUNITY_PHOTO = '/landing/stories/s3.webp';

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
  sanket: 'linear-gradient(115deg, rgb(20 66 52) 0%, rgb(36 106 80) 70%, rgb(70 152 110) 100%)',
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
