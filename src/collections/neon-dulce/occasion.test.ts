import { describe, expect, it } from 'vitest';

import { locales } from '@/i18n/locales';

import { messages } from './messages';
import { sample } from './sample-data';
import { occasionOf } from './shared';

/** Nada de un Sweet 16 debe hablar de quince, ni unos XV años de dieciséis. */
const FIFTEEN = /\bXV\b|quince|fifteen/i;
const SIXTEEN = /sweet\s*16|diecis[eé]is|sixteen/i;

describe('Neón Dulce · Sweet 16 y XV años', () => {
  it('elige el festejo por el tipo de evento', () => {
    expect(occasionOf({ type: 'sweet16' })).toBe('sweet16');
    expect(occasionOf({ type: 'quince' })).toBe('quince');
    // Puesta en otro tipo de evento, habla como en un Sweet 16 (su tipo principal).
    expect(occasionOf({ type: 'other' })).toBe('sweet16');
  });

  it('tiene los mismos textos de festejo en los dos tipos y en los dos idiomas', () => {
    for (const locale of locales) {
      const occasion = messages[locale].occasion as Record<string, Record<string, string>>;
      expect(Object.keys(occasion.quince ?? {})).toEqual(Object.keys(occasion.sweet16 ?? {}));
    }
  });

  it('ningún texto fijo ni de la muestra nombra el festejo equivocado', () => {
    for (const locale of locales) {
      const { occasion, ...rest } = messages[locale] as Record<string, unknown>;
      const { sweet16, quince } = occasion as Record<string, unknown>;
      expect(JSON.stringify(sweet16)).not.toMatch(FIFTEEN);
      expect(JSON.stringify(sweet16)).toMatch(/Sweet 16/);
      expect(JSON.stringify(quince)).not.toMatch(SIXTEEN);
      expect(JSON.stringify(quince)).toMatch(locale === 'es' ? /XV años/ : /quince/i);
      // Lo que no depende del festejo tampoco puede nombrarlo.
      expect(JSON.stringify(rest)).not.toMatch(FIFTEEN);
      expect(JSON.stringify(rest)).not.toMatch(SIXTEEN);
    }
    expect(sample.data.type).toBe('sweet16');
    expect(JSON.stringify(sample.data)).not.toMatch(FIFTEEN);
    expect(JSON.stringify(sample.guests)).not.toMatch(FIFTEEN);
    const variant = sample.variants?.quince;
    expect(variant?.data.type).toBe('quince');
    expect(JSON.stringify(variant?.data)).not.toMatch(SIXTEEN);
  });
});
