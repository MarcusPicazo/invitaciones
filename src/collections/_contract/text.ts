import { intlLocales, type Locale } from '@/i18n/locales';

import type { LocalizedText } from './schema';
import type { CollectionMessages } from './types';

/**
 * Textos de las colecciones, sin dependencias.
 *
 * Las piezas viajan con sus dos diccionarios (es y en) para cambiar de idioma al
 * instante. Para no cargar una librería de mensajes completa en la invitación,
 * este formateador cubre lo que una pieza necesita:
 *
 * - variables: `"Hola, {name}"`
 * - plurales: `{ "one": "{count} lugar", "other": "{count} lugares" }`
 */

/**
 * Texto del anfitrión en el idioma pedido. Si falta, usa el idioma principal del
 * evento y, si tampoco existe, cualquier otro. Devuelve cadena vacía si no hay texto.
 */
export function pickText(
  value: LocalizedText | undefined,
  locale: Locale,
  primaryLocale: Locale,
): string {
  if (!value) return '';
  const exact = value[locale]?.trim();
  if (exact) return exact;
  const primary = value[primaryLocale]?.trim();
  if (primary) return primary;
  for (const candidate of Object.values(value)) {
    const text = candidate?.trim();
    if (text) return text;
  }
  return '';
}

export type MessageVars = Record<string, string | number>;

export interface Translator {
  /** Texto de la clave (`"rsvp.title"`), con variables `{nombre}` reemplazadas. */
  (key: string, vars?: MessageVars): string;
  /** Texto plural: la clave apunta a un objeto `{ one, other }`. `{count}` queda disponible. */
  plural: (key: string, count: number, vars?: MessageVars) => string;
  /** `true` si la clave existe. */
  has: (key: string) => boolean;
  locale: Locale;
}

export class MissingMessageError extends Error {
  constructor(key: string, locale: Locale) {
    super(`Falta el texto "${key}" en el idioma "${locale}"`);
    this.name = 'MissingMessageError';
  }
}

function lookup(
  messages: CollectionMessages,
  key: string,
): string | CollectionMessages | undefined {
  let node: string | CollectionMessages | undefined = messages;
  for (const part of key.split('.')) {
    if (node === undefined || typeof node === 'string') return undefined;
    node = node[part];
  }
  return node;
}

function interpolate(template: string, vars: MessageVars | undefined): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/**
 * Crea el traductor de una colección para un idioma.
 *
 * Si falta una clave: en desarrollo y en las pruebas lanza un error (así
 * `collections:check` lo detecta); en producción devuelve cadena vacía para no
 * romper la invitación de nadie.
 */
export function createTranslator(messages: CollectionMessages, locale: Locale): Translator {
  const pluralRules = new Intl.PluralRules(intlLocales[locale]);
  const numberFormat = new Intl.NumberFormat(intlLocales[locale]);

  const missing = (key: string): string => {
    if (process.env.NODE_ENV !== 'production') throw new MissingMessageError(key, locale);
    return '';
  };

  const translate = ((key: string, vars?: MessageVars) => {
    const value = lookup(messages, key);
    return typeof value === 'string' ? interpolate(value, vars) : missing(key);
  }) as Translator;

  translate.plural = (key, count, vars) => {
    const forms = lookup(messages, key);
    if (forms === undefined || typeof forms === 'string') return missing(key);
    const form = forms[pluralRules.select(count)] ?? forms.other;
    if (typeof form !== 'string') return missing(key);
    return interpolate(form, { count: numberFormat.format(count), ...vars });
  };

  translate.has = (key) => lookup(messages, key) !== undefined;
  translate.locale = locale;

  return translate;
}
