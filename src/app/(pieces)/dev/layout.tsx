import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { PREPAINT_SCRIPT } from '@/collections/_runtime/prepaint';

import '@/styles/pieces.css';

/**
 * Layout raíz de las páginas internas de desarrollo (`/dev/...`).
 *
 * No son parte del producto: cada página responde 404 fuera de desarrollo
 * (ver `dev-pages.ts`), nunca se indexan y `robots.ts` las bloquea. Por eso
 * aquí no hay idiomas: los rótulos van fijos en español.
 */
export const metadata: Metadata = {
  title: 'Páginas internas',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function DevLayout({ children }: { children: ReactNode }) {
  return (
    // El script marca movimiento reducido antes del primer pintado, por eso
    // <html> puede diferir de lo que React espera.
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
