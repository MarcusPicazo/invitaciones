import { describe, expect, it } from 'vitest';

import { locales } from '@/i18n/locales';

import { messages } from './messages';
import { sample } from './sample-data';
import { occasionOf } from './shared';

/** Nada de un Sweet 16 debe hablar de quince. */
const FIFTEEN = /\bXV\b|quince|fifteen/i;

describe('Corona de Luz · XV años y Sweet 16', () => {
  it('elige el festejo por el tipo de evento', () => {
    expect(occasionOf({ type: 'sweet16' })).toBe('sweet16');
    expect(occasionOf({ type: 'quince' })).toBe('quince');
    // Puesta en otro tipo de evento, habla como en unos XV años.
    expect(occasionOf({ type: 'other' })).toBe('quince');
  });

  it('tiene los mismos textos de festejo en los dos tipos y en los dos idiomas', () => {
    for (const locale of locales) {
      const occasion = messages[locale].occasion as Record<string, Record<string, string>>;
      expect(Object.keys(occasion.sweet16 ?? {})).toEqual(Object.keys(occasion.quince ?? {}));
    }
  });

  it('en un Sweet 16 ningún texto fijo ni de la muestra nombra los quince', () => {
    for (const locale of locales) {
      const { occasion, ...rest } = messages[locale] as Record<string, unknown>;
      const sweet = (occasion as Record<string, unknown>).sweet16;
      expect(JSON.stringify(sweet)).not.toMatch(FIFTEEN);
      expect(JSON.stringify(sweet)).toMatch(/Sweet 16/);
      // Lo que no depende del festejo tampoco puede nombrarlo.
      expect(JSON.stringify(rest)).not.toMatch(FIFTEEN);
    }
    const variant = sample.variants?.sweet16;
    expect(variant?.data.type).toBe('sweet16');
    expect(JSON.stringify(variant?.data)).not.toMatch(FIFTEEN);
    expect(JSON.stringify(variant?.guests ?? sample.guests)).not.toMatch(FIFTEEN);
  });
});
