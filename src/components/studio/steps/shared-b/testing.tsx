import { NextIntlClientProvider } from 'next-intl';
import { createContext, useContext, useSyncExternalStore, type ComponentType } from 'react';
import { vi, type Mock } from 'vitest';

import type { CollectionSlug } from '@/collections/_contract/registry';
import {
  eventDataSchema,
  parseEventData,
  type EventData,
  type EventDataInput,
} from '@/collections/_contract/schema';
import type { CollectionManifest, MediaSlot } from '@/collections/_contract/types';
import type { Locale } from '@/i18n/locales';
import type { MediaResult, StudioApi, StudioStep } from '@/lib/studio/types';

import en from '../../../../../messages/en.json';
import es from '../../../../../messages/es.json';

/**
 * Apoyo para las pruebas de los pasos: un Estudio de mentira con estado (los
 * cambios al borrador se validan con el esquema y vuelven a pintar el paso) y
 * manifiestos inventados, para probar lo que las colecciones de hoy no tienen.
 *
 * Cada prueba sustituye el proveedor real así:
 *
 *   vi.mock('@/components/studio/StudioProvider', async () => ({
 *     useStudio: (await import('./shared-b/testing')).useFakeStudio,
 *   }));
 */

const FakeStudioContext = createContext<StudioApi | null>(null);

export function useFakeStudio(): StudioApi {
  const api = useContext(FakeStudioContext);
  if (!api) throw new Error('Falta <FakeStudio>');
  return api;
}

export const slot = (partial: Partial<MediaSlot> & Pick<MediaSlot, 'id'>): MediaSlot => ({
  piece: 'site',
  section: 'hero',
  kind: 'image',
  requirement: 'optional',
  label: { es: `Espacio ${partial.id}`, en: `Slot ${partial.id}` },
  ...partial,
});

/** Manifiesto completo de mentira; cada prueba cambia lo que le interesa. */
export function makeManifest(partial: Partial<CollectionManifest> = {}): CollectionManifest {
  return {
    slug: 'prueba',
    version: '1.0.0',
    name: { es: 'Prueba', en: 'Trial' },
    tagline: { es: 'Colección de prueba', en: 'Trial collection' },
    description: { es: 'Solo para pruebas.', en: 'For tests only.' },
    eventTypes: ['wedding'],
    pieces: ['invitation', 'site'],
    palettes: [
      {
        id: 'noche',
        name: { es: 'Noche', en: 'Night' },
        swatches: ['#101418', '#F3EFE7', '#D9A441'],
      },
    ],
    libraryPalettes: ['salvia', 'medianoche-oro'],
    defaultPalette: 'noche',
    tone: 'dark',
    customAccent: true,
    fontPairs: ['romantica', 'moderna'],
    defaultFontPair: 'romantica',
    intros: [{ id: 'letras', name: { es: 'Letra por letra', en: 'Letter by letter' } }],
    defaultIntro: 'letras',
    sections: [
      { id: 'hero', fixed: true },
      { id: 'story', fixed: false },
      { id: 'schedule', fixed: false },
      { id: 'venues', fixed: true },
      { id: 'lodging', fixed: false },
      { id: 'closing', fixed: false },
    ],
    sectionsReorderable: true,
    mediaSlots: [],
    webgl: false,
    motionLevels: ['cine', 'suave', 'minimo'],
    motionToggle: true,
    style: ['clasica'],
    fonts: [{ family: 'Cormorant Garamond', role: 'display', preload: false }],
    thumbnails: { en: {}, es: {} },
    ...partial,
  };
}

export const baseEvent: EventDataInput = {
  type: 'wedding',
  title: { en: 'Sofía & Mateo', es: 'Sofía & Mateo' },
  date: '2027-04-17',
  time: '17:00',
  timeZone: 'America/Mexico_City',
  locales: ['en', 'es'],
  primaryLocale: 'en',
  country: 'US',
  protagonists: [{ name: 'Sofía' }, { name: 'Mateo' }],
  venues: [{ id: 'chapel', kind: 'religious', name: 'Chapel' }],
  sections: {
    story: { enabled: true, milestones: [{ title: { en: 'We met' } }] },
    schedule: { enabled: true, items: [{ time: '17:00', title: { en: 'Ceremony' } }] },
    lodging: { enabled: true, items: [{ name: 'Hotel' }] },
  },
};

export const makeEvent = (patch: Partial<EventDataInput> = {}): EventData =>
  parseEventData({ ...baseEvent, ...patch });

interface FakeState {
  data: EventData;
  manifest: CollectionManifest;
}

interface FakeStudioOptions {
  manifest: CollectionManifest;
  data?: EventData;
  /** Manifiestos a los que `setCollection` puede cambiar, por slug. */
  manifests?: Record<string, CollectionManifest>;
  fromSample?: boolean;
}

export interface FakeStudioHandle {
  subscribe: (onChange: () => void) => () => void;
  getState: () => FakeState;
  /** Lo que el paso dejó guardado. */
  data: () => EventData;
  manifest: () => CollectionManifest;
  api: (state: FakeState, locale: Locale) => StudioApi;
  setStep: Mock<(step: StudioStep) => void>;
  replayIntro: Mock<() => void>;
  setCollection: Mock<(slug: CollectionSlug) => void>;
  fillWithSample: Mock<() => Promise<void>>;
  /** Resultado de `media.add`; cada prueba decide qué responde. */
  mediaAdd: Mock<(slotId: string, file: File) => Promise<MediaResult>>;
  saveMusicFile: Mock<(file: File) => Promise<string | null>>;
}

/** Estado del Estudio de mentira. Vive fuera de React para poder leerlo desde la prueba. */
export function createFakeStudio(options: FakeStudioOptions): FakeStudioHandle {
  let state: FakeState = { data: options.data ?? makeEvent(), manifest: options.manifest };
  const listeners = new Set<() => void>();
  const set = (patch: Partial<FakeState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };

  const update: StudioApi['update'] = (recipe) => {
    const next = recipe(state.data);
    if (next === state.data) return true;
    if (!eventDataSchema.safeParse(next).success) return false;
    set({ data: next });
    return true;
  };
  const setAppearance: StudioApi['setAppearance'] = (patch) =>
    update((current) => ({ ...current, appearance: { ...current.appearance, ...patch } }));
  const mediaOf = (slotId: string) => state.data.appearance.media[slotId] ?? [];
  const setMedia = (slotId: string, items: EventData['appearance']['media'][string]) =>
    update((current) => ({
      ...current,
      appearance: {
        ...current.appearance,
        media: { ...current.appearance.media, [slotId]: items },
      },
    }));

  const handle: FakeStudioHandle = {
    subscribe: (onChange) => {
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
      };
    },
    getState: () => state,
    data: () => state.data,
    manifest: () => state.manifest,
    setStep: vi.fn(),
    replayIntro: vi.fn(),
    setCollection: vi.fn(),
    fillWithSample: vi.fn(async () => {}),
    mediaAdd: vi.fn(),
    saveMusicFile: vi.fn(async () => 'idb:song'),
    api: ({ data, manifest }, locale) => ({
      ready: true,
      draft: {
        version: 1,
        id: 'draft-test',
        collection: manifest.slug as CollectionSlug,
        data,
        guest: { name: 'Guest', passes: 2 },
        createdAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
        fromSample: options.fromSample ?? false,
      },
      data,
      manifest,
      uiLocale: locale,
      saveState: 'saved',
      step: 'guide',
      setStep: handle.setStep,
      update,
      setAppearance,
      setCollection: (slug) => {
        handle.setCollection(slug);
        const next = options.manifests?.[slug];
        if (next) set({ manifest: next });
        return [];
      },
      setGuest: () => {},
      fillWithSample: handle.fillWithSample,
      reset: async () => {},
      preview: { piece: 'invitation', device: 'mobile', locale, replay: 0 },
      setPreview: () => {},
      replayIntro: handle.replayIntro,
      media: {
        add: async (slotId, file) => {
          const result = await handle.mediaAdd(slotId, file);
          if (result.ok) {
            const max = state.manifest.mediaSlots.find((entry) => entry.id === slotId)?.max ?? 1;
            setMedia(slotId, max === 1 ? [result.item] : [...mediaOf(slotId), result.item]);
          }
          return result;
        },
        remove: async (slotId, index) => {
          setMedia(
            slotId,
            mediaOf(slotId).filter((_, at) => at !== index),
          );
        },
        setFocal: (slotId, index, focal) => {
          setMedia(
            slotId,
            mediaOf(slotId).map((item, at) => (at === index ? { ...item, focal } : item)),
          );
        },
        resolve: (src) => (src.startsWith('idb:') ? `blob:${src.slice(4)}` : src),
      },
      saveMusicFile: handle.saveMusicFile,
      checklist: [],
      exportDraft: () => '{}',
      importDraft: () => ({ ok: true }),
      shareUrl: () => '',
      createShareUrl: async () => '',
    }),
  };
  return handle;
}

const MESSAGES = { en, es };

interface FakeStudioProps {
  studio: FakeStudioHandle;
  step: ComponentType;
  locale?: Locale;
}

/** Pinta un paso dentro del Estudio de mentira, con los textos reales de la plataforma. */
export function FakeStudio({ studio, step: Step, locale = 'en' }: FakeStudioProps) {
  const state = useSyncExternalStore(studio.subscribe, studio.getState, studio.getState);
  return (
    <NextIntlClientProvider
      locale={locale}
      messages={MESSAGES[locale]}
      timeZone="UTC"
      onError={() => {}}
    >
      <FakeStudioContext.Provider value={studio.api(state, locale)}>
        <Step />
      </FakeStudioContext.Provider>
    </NextIntlClientProvider>
  );
}
