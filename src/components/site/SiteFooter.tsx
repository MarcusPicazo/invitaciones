import { getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';

/** Año fijo de arranque: evita leer el reloj al renderizar páginas estáticas. */
const COPYRIGHT_YEAR = 2026;

export async function SiteFooter() {
  const t = await getTranslations('Footer');

  return (
    <footer className="border-line border-t">
      <div className="wrap text-muted flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8 text-sm">
        <p>{t('rights', { year: COPYRIGHT_YEAR, brand: brand.name })}</p>
        <a
          href={`mailto:${brand.contactEmail}`}
          className="hover:text-paper inline-flex min-h-11 items-center underline underline-offset-4"
        >
          {t('contact')}
        </a>
      </div>
    </footer>
  );
}
