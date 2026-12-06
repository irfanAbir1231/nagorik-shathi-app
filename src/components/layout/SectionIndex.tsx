import { cn } from '@/lib/utils/cn';

/**
 * "On this page" index for long forms: a sticky list of anchors beside the
 * content on wide screens, hidden below that where the page is short enough to
 * scroll. Plain anchors, so it works without any script.
 */
export function SectionIndex({
  label,
  items,
  className,
}: {
  readonly label: string;
  readonly items: readonly { readonly id: string; readonly label: string }[];
  readonly className?: string;
}) {
  return (
    <nav aria-label={label} className={cn('sticky top-28 hidden self-start xl:block', className)}>
      <p className="type-label-md mb-3 text-text-secondary">{label}</p>
      <ul className="flex flex-col border-s-2 border-stroke-subtle">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="-ms-0.5 flex min-h-11 items-center border-s-2 border-transparent ps-4 type-label-md text-text-secondary hover:border-stroke-brand hover:text-text-brand focus-visible:outline-3 focus-visible:outline-stroke-focus focus-visible:outline-offset-2"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
