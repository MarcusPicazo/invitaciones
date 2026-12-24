import type { Locale } from '@/i18n/locales';

import { createTranslator, type Translator } from '../_contract/text';
import type { CollectionMessages } from '../_contract/types';

import en from './messages/en.json';
import es from './messages/es.json';

/**
 * Textos fijos de Velo. Los dos idiomas viajan con la pieza para que el
 * botón de idioma cambie todo al instante, sin pedir nada al servidor.
 */
export const messages: Record<Locale, CollectionMessages> = { es, en };

/**
 * El nombre del invitado como se escribe en el saludo. En inglés "Dear The
 * Harlows," suena mal: el artículo inicial se quita ("Dear Harlows,").
 */
export function greetingName(name: string, locale: Locale): string {
  const clean = name.trim();
  return locale === 'en' ? clean.replace(/^the\s+(?=\S)/i, '') : clean;
}

const translators = new Map<Locale, Translator>();

export function getTranslator(locale: Locale): Translator {
  let translator = translators.get(locale);
  if (!translator) {
    translator = createTranslator(messages[locale], locale);
    translators.set(locale, translator);
  }
  return translator;
}
