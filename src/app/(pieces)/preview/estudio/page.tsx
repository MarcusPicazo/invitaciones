import type { Metadata } from 'next';

import { StudioPreviewLoader } from '@/components/studio/preview/StudioPreviewLoader';
import { locales, type Locale } from '@/i18n/locales';

import en from '../../../../../messages/en.json';
import es from '../../../../../messages/es.json';

export const metadata: Metadata = { title: en.Studio.preview.label };

const MESSAGES = { en, es } satisfies Record<Locale, typeof en>;

/**
 * Vista previa del Estudio: una página vacía que, ya en el navegador, lee el
 * borrador guardado y pinta la pieza real con él. No recibe nada del servidor
 * salvo los pocos textos que la pieza necesita de la plataforma.
 */
export default function StudioPreviewPage() {
  const texts = Object.fromEntries(
    locales.map((locale) => [
      locale,
      {
        branding: { label: MESSAGES[locale].Common.createYours, href: `/${locale}` },
        guestFallback: MESSAGES[locale].Studio.preview.guest.unnamed,
      },
    ]),
  ) as Record<Locale, { branding: { label: string; href: string }; guestFallback: string }>;

  return <StudioPreviewLoader texts={texts} />;
}
