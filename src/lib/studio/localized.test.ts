import { describe, expect, it } from 'vitest';

import { sample } from '@/collections/contraluz/sample-data';
import { parseEventData } from '@/collections/_contract/schema';

import {
  collectLocalizedTexts,
  getIn,
  isLocalizedText,
  LOCALIZED_GROUPS,
  setIn,
  translationProgress,
  withText,
} from './localized';

const data = parseEventData(sample.data);

describe('isLocalizedText', () => {
  it('reconoce un texto por idioma y descarta lo demás', () => {
    expect(isLocalizedText({ es: 'Hola' })).toBe(true);
    expect(isLocalizedText({ es: 'Hola', en: 'Hi' })).toBe(true);
    expect(isLocalizedText({})).toBe(false);
    expect(isLocalizedText({ es: 'Hola', otro: 'x' })).toBe(false);
    expect(isLocalizedText({ es: 3 })).toBe(false);
    expect(isLocalizedText(['es'])).toBe(false);
    expect(isLocalizedText(null)).toBe(false);
  });
});

describe('collectLocalizedTexts', () => {
  const entries = collectLocalizedTexts(data);

  it('encuentra los textos del anfitrión con su grupo, campo y posición', () => {
    expect(entries.find((entry) => entry.key === 'title')).toMatchObject({
      group: 'basics',
      field: 'title',
      index: undefined,
      value: { es: 'Sofía & Mateo' },
    });
    expect(entries.find((entry) => entry.key === 'venues.1.note')).toMatchObject({
      group: 'venues',
      field: 'note',
      index: 1,
    });
    expect(
      entries.find((entry) => entry.key === 'sections.story.milestones.0.title'),
    ).toMatchObject({ group: 'story', field: 'title', index: 0 });
    expect(entries.some((entry) => entry.key === 'invitation.tagline')).toBe(true);
  });

  it('cada camino lleva de verdad a su texto y no entra en la apariencia', () => {
    for (const entry of entries) {
      expect(getIn(data, entry.path)).toBe(entry.value);
      expect(entry.path[0]).not.toBe('appearance');
      expect(LOCALIZED_GROUPS).toContain(entry.group);
    }
    expect(new Set(entries.map((entry) => entry.key)).size).toBe(entries.length);
  });

  it('sigue el orden de los grupos', () => {
    const order = entries.map((entry) => LOCALIZED_GROUPS.indexOf(entry.group));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});

describe('setIn', () => {
  it('cambia un valor profundo sin tocar el original y validando igual', () => {
    const next = setIn(data, ['venues', 0, 'note'], { es: 'Nueva nota' });
    expect(next.venues[0]?.note).toEqual({ es: 'Nueva nota' });
    expect(data.venues[0]?.note).not.toEqual({ es: 'Nueva nota' });
    // Lo que no está en el camino conserva su identidad.
    expect(next.venues[1]).toBe(data.venues[1]);
    expect(next.sections).toBe(data.sections);
    expect(() => parseEventData(next)).not.toThrow();
  });

  it('con undefined quita la clave', () => {
    const next = setIn(data, ['place'], undefined);
    expect('place' in next).toBe(false);
  });
});

describe('withText', () => {
  it('pone, cambia y quita el texto de un idioma', () => {
    expect(withText(undefined, 'es', 'Hola')).toEqual({ es: 'Hola' });
    expect(withText({ es: 'Hola' }, 'en', 'Hi')).toEqual({ es: 'Hola', en: 'Hi' });
    expect(withText({ es: 'Hola', en: 'Hi' }, 'en', '  ')).toEqual({ es: 'Hola' });
    expect(withText({ es: 'Hola' }, 'es', '')).toBeUndefined();
    // Los espacios al escribir se conservan: los recorta el esquema al guardar.
    expect(withText(undefined, 'es', 'Hola ')).toEqual({ es: 'Hola ' });
  });
});

describe('translationProgress', () => {
  it('cuenta lo traducible y lo ya traducido', () => {
    const entries = collectLocalizedTexts(data);
    const all = translationProgress(entries, 'es', 'en');
    expect(all.total).toBeGreaterThan(10);
    expect(all.done).toBe(all.total);

    const missing = collectLocalizedTexts(setIn(data, ['title'], { es: 'Sofía & Mateo' }));
    expect(translationProgress(missing, 'es', 'en')).toEqual({
      total: all.total,
      done: all.total - 1,
    });
  });
});
