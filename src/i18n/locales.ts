/**
 * Idiomas de la plataforma. El inglés es el idioma por defecto (el mercado
 * principal es Estados Unidos) y el español es el segundo.
 *
 * Para sumar un idioma: agrégalo a `locales`, crea `messages/<código>.json`,
 * agrega los textos de cada colección y completa los mapas de este archivo.
 * La prueba de paridad de claves avisa si falta alguna traducción.
 */
export const locales = ['en', 'es'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

/** Nombre de cada idioma escrito en ese mismo idioma. */
export const localeNames: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
};

/** Variante regional que se usa con `Intl` para fechas, horas y números. */
export const intlLocales: Record<Locale, string> = {
  es: 'es-MX',
  en: 'en-US',
};

/** Código para la etiqueta Open Graph `og:locale`. */
export const openGraphLocales: Record<Locale, string> = {
  es: 'es_MX',
  en: 'en_US',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/** Devuelve un idioma válido; si el valor no lo es, usa el idioma por defecto. */
export function toLocale(value: unknown, fallback: Locale = defaultLocale): Locale {
  return isLocale(value) ? value : fallback;
}
