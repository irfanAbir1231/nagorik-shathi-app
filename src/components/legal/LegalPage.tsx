import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import type { LegalDocument } from '@/lib/legal/content';

/** A public text page (privacy policy, account deletion): readable without an account. */
export function LegalPage({ document, contactEmail }: { document: LegalDocument; contactEmail?: string | undefined }) {
  return (
    <div className="min-h-screen bg-surface-sunken">
      <header className="border-b border-stroke-subtle bg-surface">
        <div className="mx-auto flex max-w-content items-center justify-between gap-3 px-4 py-4 md:px-5">
          <div>
            <p className="type-label-lg text-text-brand">Nagorik Shathi</p>
            <h1 className="type-heading-lg text-text-primary">{document.title}</h1>
          </div>
          <LocaleSwitcher />
        </div>
      </header>

      <main className="mx-auto flex max-w-content flex-col gap-6 px-4 py-8 md:px-5">
        <p className="type-caption text-text-tertiary">{document.updated}</p>
        <p className="type-body-lg max-w-text text-text-secondary">{document.intro}</p>

        {document.sections.map((section) => (
          <section key={section.heading} className="flex max-w-text flex-col gap-3">
            <h2 className="type-heading-sm text-text-primary">{section.heading}</h2>
            {section.text?.map((paragraph) => (
              <p key={paragraph} className="type-body-lg text-text-secondary">
                {paragraph}
              </p>
            ))}
            {section.list ? (
              <ul className="type-body-lg flex list-disc flex-col gap-2 pl-6 text-text-secondary">
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <section className="flex max-w-text flex-col gap-3">
          <h2 className="type-heading-sm text-text-primary">{document.contactHeading}</h2>
          {contactEmail ? (
            <p className="type-body-lg text-text-secondary">
              <a className="text-text-brand underline" href={`mailto:${contactEmail}`}>
                {contactEmail}
              </a>
            </p>
          ) : (
            <p className="type-body-lg text-text-secondary">{document.contactMissing}</p>
          )}
        </section>
      </main>
    </div>
  );
}
