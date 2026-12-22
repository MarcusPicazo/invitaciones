import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { locale as rootLocale } from 'next/root-params';

import { PREPAINT_SCRIPT } from '@/collections/_runtime/prepaint';
import { siteUrl } from '@/config/brand';
import { isLocale, locales } from '@/i18n/locales';

import '@/styles/pieces.css';

/**
 * Layout raíz de las demos a pantalla completa (`/demo/<idioma>/<colección>/<pieza>`).
 *
 * Aquí no hay encabezado, pie ni Tailwind: la pieza ocupa toda la pantalla y
 * trae sus propios estilos. El catálogo muestra estas mismas páginas dentro de
 * un marco de teléfono.
 */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // Las demos repiten contenido del catálogo: no se indexan por separado.
  robots: { index: false, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function DemoLayout({ children }: LayoutProps<'/demo/[locale]'>) {
  const locale = await rootLocale();
  if (!isLocale(locale)) notFound();

  return (
    // El script marca movimiento reducido y modo ligero antes del primer pintado,
    // por eso <html> puede diferir de lo que React espera.
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
