import type messages from '../../messages/es.json';

import type { Locale } from './locales';

/**
 * Le dice a next-intl cuáles textos existen. Con esto, pedir una clave que no
 * está en `messages/es.json` es un error de TypeScript, no una sorpresa en
 * producción. Que `en.json` tenga las mismas claves lo revisa una prueba.
 */
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
