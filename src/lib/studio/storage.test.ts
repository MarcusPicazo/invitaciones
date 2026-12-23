import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { sample } from '@/collections/contraluz/sample-data';
import { parseEventData } from '@/collections/_contract/schema';

import { createDraft, pickSampleGuest } from './draft';
import {
  createDraftSaver,
  CURRENT_KEY,
  draftKey,
  readCurrentDraft,
  readDraft,
  readUiState,
  removeDraft,
  writeDraft,
  writeUiState,
} from './storage';
import type { SaveState, StudioDraft } from './types';

const data = parseEventData(sample.data);
const draft = createDraft(
  { collection: 'contraluz', data, guest: pickSampleGuest(sample.guests, 'es') },
  { id: 'd-guardado', now: new Date('2026-12-23T12:00:00.000Z') },
);

/** Almacenamiento de mentira, con la forma del de verdad. */
function fakeStorage(options: { full?: boolean } = {}) {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (options.full) throw new DOMException('Sin espacio', 'QuotaExceededError');
      items.set(key, value);
    },
    removeItem: (key: string) => void items.delete(key),
  };
}

describe('borrador en localStorage', () => {
  it('guarda el borrador con su id y lo marca como el abierto', () => {
    const storage = fakeStorage();
    expect(writeDraft(draft, storage)).toBe(true);
    expect(storage.items.get(CURRENT_KEY)).toBe('d-guardado');
    expect(storage.items.has('studio:draft:d-guardado')).toBe(true);
    expect(readCurrentDraft(storage)).toEqual(draft);
    expect(readDraft('d-guardado', storage)).toEqual(draft);
  });

  it('sin borrador guardado, o con uno dañado, devuelve null', () => {
    const storage = fakeStorage();
    expect(readCurrentDraft(storage)).toBeNull();
    storage.items.set(CURRENT_KEY, 'd-roto');
    storage.items.set(draftKey('d-roto'), '{"version":1,"id":');
    expect(readCurrentDraft(storage)).toBeNull();
    storage.items.set(draftKey('d-roto'), JSON.stringify({ ...draft, data: { type: 'x' } }));
    expect(readCurrentDraft(storage)).toBeNull();
  });

  it('tolera un navegador sin almacenamiento o sin espacio', () => {
    expect(writeDraft(draft, null)).toBe(false);
    expect(readCurrentDraft(null)).toBeNull();
    expect(writeDraft(draft, fakeStorage({ full: true }))).toBe(false);
    const broken = {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('bloqueado');
      },
      removeItem: () => {
        throw new Error('bloqueado');
      },
    };
    expect(readCurrentDraft(broken)).toBeNull();
    expect(() => removeDraft('x', broken)).not.toThrow();
    expect(readUiState(broken)).toEqual({});
    expect(() => writeUiState({ step: 'review' }, broken)).not.toThrow();
  });

  it('borra un borrador por su id', () => {
    const storage = fakeStorage();
    writeDraft(draft, storage);
    removeDraft(draft.id, storage);
    expect(readDraft(draft.id, storage)).toBeNull();
  });
});

describe('guardado diferido', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = (ok = true) => {
    const written: StudioDraft[] = [];
    const states: SaveState[] = [];
    const saver = createDraftSaver({
      delay: 300,
      write: (value) => {
        written.push(value);
        return ok;
      },
      onState: (state) => states.push(state),
    });
    return { saver, written, states };
  };

  it('varios cambios seguidos se guardan una sola vez, con lo último', () => {
    const { saver, written, states } = setup();
    const second = { ...draft, updatedAt: '2026-12-23T12:00:01.000Z' };
    saver.schedule(draft);
    vi.advanceTimersByTime(200);
    saver.schedule(second);
    vi.advanceTimersByTime(299);
    expect(written).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(written).toEqual([second]);
    expect(states).toEqual(['saving', 'saving', 'saved']);
  });

  it('flush guarda al momento y cancel olvida lo pendiente', () => {
    const { saver, written } = setup();
    saver.schedule(draft);
    saver.flush();
    expect(written).toEqual([draft]);
    saver.flush();
    expect(written).toHaveLength(1);

    saver.schedule(draft);
    saver.cancel();
    vi.advanceTimersByTime(1000);
    expect(written).toHaveLength(1);
  });

  it('avisa si el navegador no dejó guardar', () => {
    const { saver, states } = setup(false);
    saver.schedule(draft);
    vi.advanceTimersByTime(300);
    expect(states).toEqual(['saving', 'error']);
  });
});

describe('lo que se está viendo', () => {
  it('recuerda paso y vista previa, y descarta valores que no existen', () => {
    const storage = fakeStorage();
    writeUiState({ step: 'palette', piece: 'site', device: 'desktop', locale: 'es' }, storage);
    expect(readUiState(storage)).toEqual({
      step: 'palette',
      piece: 'site',
      device: 'desktop',
      locale: 'es',
    });
    storage.items.set('studio:ui', JSON.stringify({ step: 'inventado', piece: 3, locale: 'fr' }));
    expect(readUiState(storage)).toEqual({
      step: undefined,
      piece: undefined,
      device: undefined,
      locale: undefined,
    });
    storage.items.set('studio:ui', 'no es json');
    expect(readUiState(storage)).toEqual({});
  });
});
