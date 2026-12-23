import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { PREPAINT_SCRIPT } from '@/collections/_runtime/prepaint';
import { siteUrl } from '@/config/brand';
import { defaultLocale } from '@/i18n/locales';

import '@/styles/pieces.css';

/**
 * Layout raíz de la vista previa del Estudio (`/preview/estudio`).
 *
 * Igual que el de las demos: sin encabezado, pie ni Tailwind. La pieza ocupa
 * toda la ventana del `<iframe>` en el que el Estudio la muestra, y por eso se
 * comporta como en un celular aunque el Estudio esté en una pantalla grande.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // Solo tiene sentido dentro del Estudio: no se indexa ni se sigue.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    // El idioma real lo pone la pieza al montarse (el borrador decide cuál es).
    // El script marca movimiento reducido y modo ligero antes del primer pintado.
    <html lang={defaultLocale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
