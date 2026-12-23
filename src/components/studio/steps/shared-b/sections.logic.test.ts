import { describe, expect, it } from 'vitest';

import type { ResolvedSection } from '@/collections/_contract/appearance';
import { parseEventData } from '@/collections/_contract/schema';

import {
  humanizeSectionId,
  movableNeighbor,
  moveSectionBy,
  moveSectionTo,
  sectionHasContent,
  setSectionVisible,
  toAppearanceSections,
} from './sections.logic';

const section = (id: string, fixed = false, visible = true): ResolvedSection => ({
  id,
  fixed,
  visible,
});

const list = [
  section('hero', true),
  section('story'),
  section('schedule'),
  section('venues', true),
  section('gifts'),
  section('closing'),
];

const ids = (sections: readonly ResolvedSection[]) => sections.map((entry) => entry.id);

describe('mover secciones', () => {
  it('baja y sube una sección un lugar', () => {
    expect(ids(moveSectionBy(list, 'story', 1))).toEqual([
      'hero',
      'schedule',
      'story',
      'venues',
      'gifts',
      'closing',
    ]);
    expect(ids(moveSectionBy(list, 'closing', -1))).toEqual([
      'hero',
      'story',
      'schedule',
      'venues',
      'closing',
      'gifts',
    ]);
  });

  it('las fijas conservan su lugar: las demás saltan sobre ellas', () => {
    const moved = moveSectionBy(list, 'schedule', 1);
    expect(ids(moved)).toEqual(['hero', 'story', 'gifts', 'venues', 'schedule', 'closing']);
    expect(moved[0]?.id).toBe('hero');
    expect(moved[3]?.id).toBe('venues');
  });

  it('en los extremos devuelve la misma lista', () => {
    expect(moveSectionBy(list, 'story', -1)).toBe(list);
    expect(moveSectionBy(list, 'closing', 1)).toBe(list);
  });

  it('una fija o un id desconocido no se mueven', () => {
    expect(moveSectionBy(list, 'hero', 1)).toBe(list);
    expect(moveSectionTo(list, 'venues', 'story')).toBe(list);
    expect(moveSectionTo(list, 'story', 'hero')).toBe(list);
    expect(moveSectionTo(list, 'nada', 'story')).toBe(list);
    expect(moveSectionTo(list, 'story', 'story')).toBe(list);
  });

  it('arrastrar lleva la sección al lugar de otra', () => {
    expect(ids(moveSectionTo(list, 'closing', 'story'))).toEqual([
      'hero',
      'closing',
      'story',
      'venues',
      'schedule',
      'gifts',
    ]);
    expect(ids(moveSectionTo(list, 'story', 'closing'))).toEqual([
      'hero',
      'schedule',
      'gifts',
      'venues',
      'closing',
      'story',
    ]);
  });

  it('no modifica la lista original', () => {
    const before = ids(list);
    moveSectionTo(list, 'closing', 'story');
    expect(ids(list)).toEqual(before);
  });

  it('dice cuál es la vecina movible', () => {
    expect(movableNeighbor(list, 'schedule', 1)?.id).toBe('gifts');
    expect(movableNeighbor(list, 'story', -1)).toBeUndefined();
    expect(movableNeighbor(list, 'hero', 1)).toBeUndefined();
  });
});

describe('visibilidad', () => {
  it('oculta una sección y deja las fijas como están', () => {
    const hidden = setSectionVisible(list, 'gifts', false);
    expect(hidden.find((entry) => entry.id === 'gifts')?.visible).toBe(false);
    expect(
      setSectionVisible(list, 'hero', false).find((entry) => entry.id === 'hero')?.visible,
    ).toBe(true);
  });

  it('guarda toda la lista en su orden', () => {
    expect(toAppearanceSections(setSectionVisible(list, 'story', false)).slice(0, 3)).toEqual([
      { id: 'hero', visible: true },
      { id: 'story', visible: false },
      { id: 'schedule', visible: true },
    ]);
  });
});

describe('nombres y contenido', () => {
  it('deja en limpio un id sin traducción', () => {
    expect(humanizeSectionId('dressCode')).toBe('Dress code');
    expect(humanizeSectionId('photoBooth2')).toBe('Photo booth2');
    expect(humanizeSectionId('after-party')).toBe('After party');
    expect(humanizeSectionId('faq')).toBe('Faq');
  });

  it('sabe si una sección tiene algo que mostrar', () => {
    const data = parseEventData({
      type: 'quince',
      title: { es: 'XV' },
      date: '2027-05-08',
      time: '18:00',
      timeZone: 'America/Chicago',
      locales: ['es'],
      primaryLocale: 'es',
      country: 'US',
      protagonists: [{ name: 'Valentina' }],
      damas: [{ name: 'Camila' }],
      sections: { story: { enabled: true } },
    });
    expect(sectionHasContent('story', data)).toBe(true);
    expect(sectionHasContent('gifts', data)).toBe(false);
    expect(sectionHasContent('court', data)).toBe(true);
    expect(sectionHasContent('venues', data)).toBe(false);
    expect(sectionHasContent('closing', data)).toBe(true);
    expect(sectionHasContent('hero', data)).toBe(true);
    expect(sectionHasContent('travel', data)).toBe(true);
  });
});
