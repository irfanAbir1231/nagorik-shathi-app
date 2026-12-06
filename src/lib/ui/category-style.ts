import {
  Briefcase, GraduationCap, HandHeart, HeartPulse, Landmark, LifeBuoy, Microscope, Scale, Sprout, Store, Wrench,
  type LucideIcon,
} from 'lucide-react';

/**
 * One colour and icon per programme category, shared by the dashboard, the
 * programme list and the public Nagorik Shathi page so a category looks the same
 * everywhere. Colours are mid-tone: white text on `color`, and `color` at ~10%
 * as a tint behind dark text, both pass contrast.
 */
export interface CategoryStyle {
  readonly color: string;
  readonly icon: LucideIcon;
  readonly label: { readonly bn: string; readonly en: string };
}

export const CATEGORY_STYLE: Record<string, CategoryStyle> = {
  scholarship: { color: '#3F6FD8', icon: GraduationCap, label: { bn: 'বৃত্তি', en: 'Scholarships' } },
  healthcare: { color: '#D9485F', icon: HeartPulse, label: { bn: 'চিকিৎসা', en: 'Healthcare' } },
  social_welfare: { color: '#C2185B', icon: HandHeart, label: { bn: 'ভাতা', en: 'Allowances' } },
  agriculture: { color: '#3E8E41', icon: Sprout, label: { bn: 'কৃষি', en: 'Agriculture' } },
  business: { color: '#E07A1F', icon: Store, label: { bn: 'ব্যবসা', en: 'Business' } },
  legal_aid: { color: '#6B4FBB', icon: Scale, label: { bn: 'আইনি সহায়তা', en: 'Legal aid' } },
  employment: { color: '#00838F', icon: Briefcase, label: { bn: 'কাজ', en: 'Employment' } },
  financial: { color: '#2E6F9E', icon: Landmark, label: { bn: 'ব্যাংক ও ঋণ', en: 'Finance' } },
  training: { color: '#0F7B6C', icon: Wrench, label: { bn: 'প্রশিক্ষণ', en: 'Training' } },
  disaster: { color: '#B5532A', icon: LifeBuoy, label: { bn: 'দুর্যোগ', en: 'Disaster' } },
  research: { color: '#5A6B7B', icon: Microscope, label: { bn: 'গবেষণা', en: 'Research' } },
};

const FALLBACK: CategoryStyle = { color: '#214A75', icon: Landmark, label: { bn: 'সহায়তা', en: 'Support' } };

export function categoryStyle(category: string): CategoryStyle {
  return CATEGORY_STYLE[category] ?? FALLBACK;
}
