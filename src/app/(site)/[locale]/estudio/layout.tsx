import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';

import '@/styles/studio.css';

/**
 * El Estudio es una aplicación a pantalla completa: sin el encabezado ni el pie
 * del sitio (esos viven en `(web)/layout.tsx`).
 *
 * Es la única parte de la plataforma cuyos textos sí viajan al navegador: todo
 * aquí es interactivo. Viajan solo los espacios de nombres que el Estudio usa.
 */
const CLIENT_NAMESPACES = ['Studio', 'StudioPanel', 'EventTypes', 'Pieces'];

// Es una herramienta, no contenido: los buscadores no la listan.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export const viewport: Viewport = {
  themeColor: '#0c0a09',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  // Los campos abren el teclado: que el panel se acomode en lugar de taparse.
  interactiveWidget: 'resizes-content',
};

export default async function StudioLayout({ children }: { children: ReactNode }) {
  const all: Record<string, unknown> = await getMessages();
  const messages = Object.fromEntries(
    CLIENT_NAMESPACES.filter((namespace) => namespace in all).map((namespace) => [
      namespace,
      all[namespace],
    ]),
  );

  return <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>;
}
