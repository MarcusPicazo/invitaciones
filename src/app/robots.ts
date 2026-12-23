import type { MetadataRoute } from 'next';

import { siteUrl } from '@/config/brand';

/** Los buscadores pueden leer la plataforma, pero nunca las páginas de invitados. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/demo/', '/preview/', '/dev/', '/e/', '/i/', '/a/', '/vivo/'],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
