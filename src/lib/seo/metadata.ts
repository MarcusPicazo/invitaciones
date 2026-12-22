import type { Metadata, ResolvingMetadata } from 'next';

import { brand } from '@/config/brand';
import { getPathname } from '@/i18n/navigation';
import { defaultLocale, locales, openGraphLocales, type Locale } from '@/i18n/locales';

type Href = Parameters<typeof getPathname>[0]['href'];

/** Direcciones de una página en cada idioma, para `hreflang` y el mapa del sitio. */
export function localizedPaths(href: Href): Record<Locale, string> {
  return Object.fromEntries(
    locales.map((locale) => [locale, getPathname({ href, locale })]),
  ) as Record<Locale, string>;
}

interface PageMetadataOptions {
  locale: Locale;
  /** Ruta interna de la página (la de `routing.pathnames`). */
  href: Href;
  title: string;
  description: string;
  /**
   * Metadatos de la página que la contiene. De ahí se hereda la imagen para
   * compartir: sin esto, definir `openGraph` aquí la borraría.
   */
  parent: ResolvingMetadata;
}

/**
 * Metadatos de una página de la plataforma: título, descripción, vista previa
 * al compartir y sus versiones en otros idiomas.
 */
export async function pageMetadata({
  locale,
  href,
  title,
  description,
  parent,
}: PageMetadataOptions): Promise<Metadata> {
  const paths = localizedPaths(href);
  const inherited = (await parent).openGraph?.images ?? [];
  return {
    title,
    description,
    alternates: {
      canonical: paths[locale],
      languages: { ...paths, 'x-default': paths[defaultLocale] },
    },
    openGraph: {
      type: 'website',
      siteName: brand.name,
      locale: openGraphLocales[locale],
      url: paths[locale],
      title: `${title} · ${brand.name}`,
      description,
      images: inherited,
    },
  };
}
