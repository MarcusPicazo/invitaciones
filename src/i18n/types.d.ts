import type messages from '../../messages/en.json';

import type { Locale } from './locales';

/**
 * Le dice a next-intl cuáles textos existen. Con esto, pedir una clave que no
 * está en `messages/en.json` es un error de TypeScript, no una sorpresa en
 * producción. Que `es.json` tenga las mismas claves lo revisa una prueba.
 */
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
