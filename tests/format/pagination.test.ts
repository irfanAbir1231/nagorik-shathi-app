import { describe, it, expect } from 'vitest';
import { pageWindow } from '@/lib/format/pagination';

describe('pageWindow', () => {
  it('shows every page when there are few', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('keeps the first and last page and a window around the current one', () => {
    expect(pageWindow(1, 25)).toEqual([1, 2, 3, '…', 25]);
    expect(pageWindow(12, 25)).toEqual([1, '…', 11, 12, 13, '…', 25]);
    expect(pageWindow(25, 25)).toEqual([1, '…', 23, 24, 25]);
  });

  it('never skips a single page with an ellipsis', () => {
    const out = pageWindow(4, 10);
    expect(out).toEqual([1, 2, 3, 4, 5, '…', 10]);
  });
});
