import type { MetadataRoute } from 'next';

import { collectionSlugs } from '@/collections/_contract/registry';
import { siteUrl } from '@/config/brand';
import { defaultLocale } from '@/i18n/locales';
import { localizedPaths } from '@/lib/seo/metadata';

/** Mapa del sitio: cada página pública de la plataforma, con sus dos idiomas. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = [
    localizedPaths('/'),
    localizedPaths('/colecciones'),
    ...collectionSlugs.map((slug) =>
      localizedPaths({ pathname: '/colecciones/[slug]', params: { slug } }),
    ),
    localizedPaths('/precios'),
    localizedPaths('/privacidad'),
    localizedPaths('/terminos'),
  ];

  return pages.map((paths) => ({
    url: `${base}${paths[defaultLocale]}`,
    alternates: {
      languages: Object.fromEntries(
        Object.entries(paths).map(([locale, path]) => [locale, `${base}${path}`]),
      ),
    },
  }));
}
