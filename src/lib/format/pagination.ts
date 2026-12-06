/**
 * Which page numbers to show in a pager: the first, the last, and a window
 * around the current page, with "…" where numbers are skipped.
 *
 *   pageWindow(1, 25)  → [1, 2, 3, '…', 25]
 *   pageWindow(12, 25) → [1, '…', 11, 12, 13, '…', 25]
 */
export function pageWindow(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3].forEach((n) => pages.add(n));
  if (current >= total - 2) [total - 1, total - 2].forEach((n) => pages.add(n));
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((n, i) => {
    if (i > 0) {
      const gap = n - sorted[i - 1]!;
      // One missing page is shown as itself: "…" would hide no more than that number would.
      if (gap === 2) out.push(n - 1);
      else if (gap > 2) out.push('…');
    }
    out.push(n);
  });
  return out;
}
