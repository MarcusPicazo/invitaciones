import type { Locale } from '@/i18n/locales';

import { createTranslator, type Translator } from '../../_contract/text';
import type { CollectionMessages } from '../../_contract/types';

import en from './messages/en.json';
import es from './messages/es.json';

/**
 * Textos de la biblioteca de movimiento ("Entrar con sonido", "Saltar",
 * "Animaciones"). Viven aquí para que las 12 colecciones digan lo mismo; una
 * colección puede pasar su propio texto a cualquier módulo si quiere otro tono.
 */
export const kitMessages: Record<Locale, CollectionMessages> = { es, en };

const translators = new Map<Locale, Translator>();

export function getKitTranslator(locale: Locale): Translator {
  let translator = translators.get(locale);
  if (!translator) {
    translator = createTranslator(kitMessages[locale], locale);
    translators.set(locale, translator);
  }
  return translator;
}
