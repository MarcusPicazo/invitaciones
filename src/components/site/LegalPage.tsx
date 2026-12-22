import { getLocale, getTranslations } from 'next-intl/server';

import type { LegalContent } from '@/content/legal/types';
import { intlLocales, toLocale } from '@/i18n/locales';
import { formatLocalDate } from '@/lib/datetime/zoned';

/** Página de texto legal (aviso de privacidad, términos). */
export async function LegalPage({ title, content }: { title: string; content: LegalContent }) {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Legal');
  const tCommon = await getTranslations('Common');
  const document = content.documents[locale];
  const updated = formatLocalDate(intlLocales[locale], content.updated, undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <article className="wrap flex flex-col gap-10 py-16 md:py-24">
      <header className="flex max-w-3xl flex-col gap-5">
        <p className="label-caps text-gold">{tCommon('draft')}</p>
        <h1 className="font-display text-[clamp(2.4rem,7vw,4.5rem)] leading-[0.95] tracking-[-0.03em]">
          {title}
        </h1>
        <p className="text-muted text-sm">{t('updated', { date: updated })}</p>
        <p className="border-gold text-paper-2 border-l-2 pl-4">{t('draftNotice')}</p>
        <p className="text-paper-2 text-lg leading-snug">{document.intro}</p>
      </header>

      <div className="flex max-w-3xl flex-col gap-10">
        {document.sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-4">
            <h2 className="font-display text-2xl leading-tight">{section.heading}</h2>
            {section.list ? (
              <ul className="text-paper-2 flex list-disc flex-col gap-2 pl-5">
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="text-paper-2">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
