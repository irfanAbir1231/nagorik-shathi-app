/**
 * Shown the moment an admin link is clicked, while the next page's data loads,
 * so the shell stays put and the content area never freezes on the old page.
 */
export default function Loading() {
  const bar = 'rounded-lg bg-ramp-neutral-100 motion-safe:animate-pulse';
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">…</span>
      <div className={`${bar} h-20 rounded-xl`} aria-hidden="true" />
      <div className="flex gap-2" aria-hidden="true">
        <div className={`${bar} h-9 w-64`} />
        <div className={`${bar} h-9 w-28`} />
      </div>
      <div className="overflow-hidden rounded-xl border border-stroke-subtle" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="flex items-center gap-4 border-t border-stroke-subtle px-4 py-3 first:border-t-0">
            <div className={`${bar} h-4 w-1/3`} />
            <div className={`${bar} h-4 w-20`} />
            <div className={`${bar} h-4 w-24`} />
          </div>
        ))}
      </div>
    </div>
  );
}
