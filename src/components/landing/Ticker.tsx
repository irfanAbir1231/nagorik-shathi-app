import { Asterisk } from 'lucide-react';

/** Scrolling band of topics. The second copy is decorative and hidden from assistive tech. */
export function Ticker({ items, label }: { readonly items: readonly string[]; readonly label: string }) {
  const row = (copy: boolean) => (
    <ul
      aria-hidden={copy || undefined}
      className={`flex shrink-0 items-center gap-8 pe-8 motion-reduce:flex-wrap motion-reduce:justify-center ${copy ? 'marquee-copy' : ''}`}
    >
      {items.map((item) => (
        <li key={item} className="flex items-center gap-8 whitespace-nowrap type-heading-sm text-white">
          {item}
          <Asterisk size={22} className="icon text-accent-sun" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={label} className="overflow-hidden bg-surface-brand py-4">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
