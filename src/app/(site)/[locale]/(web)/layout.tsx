import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { LiveAccentRoot } from '@/components/site/LiveAccent';
import { RouteTransition } from '@/components/site/RouteTransition';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteMotionProvider } from '@/components/site/SiteMotion';
import { SitePill } from '@/components/site/SitePill';

/**
 * Páginas normales de la plataforma (inicio, catálogo, precio, legales). El
 * grupo `(web)` no aparece en la dirección; solo separa estas páginas del Estudio.
 *
 * Aquí viven los cimientos del sitio público (guía en
 * `src/components/site/README.md`): la raíz `.sitio` con el nivel de
 * movimiento, el acento vivo, la píldora de navegación, la transición entre
 * rutas y el pie.
 */
export default async function WebLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('Common');

  return (
    <SiteMotionProvider>
      <a
        href="#contenido"
        className="bg-marfil text-tinta sr-only z-[70] rounded-full px-5 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('skipToContent')}
      </a>
      <LiveAccentRoot />
      <RouteTransition />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <SitePill />
    </SiteMotionProvider>
  );
}
