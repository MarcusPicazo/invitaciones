import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { defaultLocale, locales } from '@/i18n/locales';
import { compareMessages, type MessageTree } from '@/lib/i18n/message-keys';

/**
 * Falla si una clave existe en un idioma y no en otro, si un texto quedó vacío
 * o si las variables de un texto no coinciden entre idiomas.
 */
function load(locale: string): MessageTree {
  const file = join(process.cwd(), 'messages', `${locale}.json`);
  return JSON.parse(readFileSync(file, 'utf8')) as MessageTree;
}

describe('textos de la plataforma', () => {
  const reference = load(defaultLocale);

  for (const locale of locales) {
    if (locale === defaultLocale) continue;

    it(`"${locale}" tiene las mismas claves que "${defaultLocale}"`, () => {
      const report = compareMessages(reference, load(locale));
      expect(report.missing, 'claves que faltan').toEqual([]);
      expect(report.extra, 'claves que sobran').toEqual([]);
      expect(report.empty, 'textos vacíos').toEqual([]);
      expect(report.mismatchedPlaceholders, 'variables distintas').toEqual([]);
    });
  }

  it(`"${defaultLocale}" no tiene textos vacíos`, () => {
    expect(compareMessages(reference, reference).empty).toEqual([]);
  });
});
