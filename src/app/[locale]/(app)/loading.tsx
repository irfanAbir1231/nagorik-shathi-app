import { ContentSkeleton } from '@/components/layout/ContentSkeleton';

/** Fallback for any signed-in page that has not drawn its own title yet. */
export default function Loading() {
  return <ContentSkeleton />;
}
