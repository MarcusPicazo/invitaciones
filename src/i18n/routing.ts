import { defineRouting } from 'next-intl/routing';

import { defaultLocale, locales } from './locales';

/**
 * Rutas con prefijo de idioma (`/es/...`, `/en/...`).
 *
 * `pathnames` traduce la parte visible de la URL: la carpeta interna es
 * siempre la española (`/colecciones`) y en inglés se muestra `/collections`.
 * Las rutas públicas de invitados (`/e`, `/i`, `/a`, `/vivo`) no pasan por aquí.
 */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
  pathnames: {
    '/': '/',
    '/colecciones': { es: '/colecciones', en: '/collections' },
    '/colecciones/[slug]': { es: '/colecciones/[slug]', en: '/collections/[slug]' },
  },
});

export type AppPathname = keyof typeof routing.pathnames;
