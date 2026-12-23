import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';

/**
 * Páginas normales de la plataforma (inicio, catálogo, precio, legales): con
 * encabezado, pie y enlace para saltar al contenido. El grupo `(web)` no
 * aparece en la dirección; solo separa estas páginas del Estudio.
 */
export default async function WebLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('Common');

  return (
    <>
      <a
        href="#contenido"
        className="bg-paper text-ink sr-only z-50 rounded-full px-5 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('skipToContent')}
      </a>
      <SiteHeader />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
