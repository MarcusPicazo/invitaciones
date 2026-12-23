import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';

import { PREPAINT_SCRIPT } from '@/collections/_runtime/prepaint';

import '@/styles/pieces.css';

/**
 * Layout raíz de las páginas internas de desarrollo (`/dev/...`).
 *
 * Solo existen al desarrollar (`npm run dev`) o cuando la compilación lleva
 * `ENABLE_DEV_PAGES=1` (así las abren las pruebas de Playwright). En producción
 * responden 404.
 */
export const metadata: Metadata = {
  title: 'Dev',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const enabled = process.env.NODE_ENV !== 'production' || process.env.ENABLE_DEV_PAGES === '1';

export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (!enabled) notFound();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
