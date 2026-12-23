'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';

import type { Locale } from '@/i18n/locales';

import { isMotionLevel } from './motion-level';
import { isHexColor, isLibraryPalette, normalizeHex } from './palettes';
import type { HostManifest } from './host-manifest';
import { PieceHost } from './PieceHost';
import type { CollectionSlug } from './registry';
import { pickText } from './text';
import type {
  BrandingContext,
  EventData,
  GuestContext,
  PieceId,
  PieceLinks,
  RsvpAnswer,
  RsvpContext,
  SampleGuest,
} from './types';

interface DemoPieceHostProps {
  collection: CollectionSlug;
  piece: PieceId;
  data: EventData;
  initialLocale: Locale;
  guests: SampleGuest[];
  /** Del manifiesto de la colección: lo que `PieceHost` necesita. */
  manifest: HostManifest;
  /**
   * Lo que ofrece la colección (ids), para poder probarlo desde la dirección:
   * `?palette=`, `?font=` e `?intro=`.
   */
  options: {
    palettes: readonly string[];
    fontPairs: readonly string[];
    intros: readonly string[];
  };
  /** Enlace "Create yours" del final de la invitación, en cada idioma. */
  branding: Record<Locale, BrandingContext>;
  /** Dirección de esta pieza y de las demás, en cada idioma. */
  hrefs: Record<Locale, PieceLinks & { self: string }>;
}

const RSVP_EVENT = 'demo-rsvp-change';

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function subscribeToRsvp(onChange: () => void) {
  window.addEventListener(RSVP_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(RSVP_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

const noopSubscribe = () => () => {};
const readHash = () => decodeURIComponent(window.location.hash.slice(1));
const readSearch = () => window.location.search;

function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parseAnswer(raw: string | null): RsvpAnswer | undefined {
  if (!raw) return undefined;
  try {
    const value = JSON.parse(raw) as Partial<RsvpAnswer>;
    if (typeof value.attending !== 'boolean' || typeof value.passes !== 'number') return undefined;
    return {
      attending: value.attending,
      passes: value.passes,
      diet: typeof value.diet === 'string' ? value.diet : undefined,
      message: typeof value.message === 'string' ? value.message : undefined,
    };
  } catch {
    return undefined;
  }
}

/**
 * Demo de una pieza con datos de ejemplo, como en el catálogo.
 *
 * - El invitado se elige con `#id` en la dirección (por ejemplo `#familia-rodriguez`).
 * - La confirmación se guarda solo en este navegador: no se envía a ningún lado.
 * - `?motion=reduced` y `?lite=1` permiten probar esos modos.
 * - `?motion=cine|suave|minimo` pide un nivel de movimiento, como lo haría el
 *   anfitrión en el Estudio.
 * - `?palette=<id>` muestra otra de las paletas de la colección.
 * - `?accent=<hex sin #>` prueba "Mi color" (sobre una paleta de la biblioteca).
 * - `?font=<par>` e `?intro=<id>` eligen par tipográfico y apertura.
 * - `?stress=long` pinta nombres muy largos y `?stress=minimal` deja vacío todo
 *   lo opcional: sirven para revisar que el diseño aguanta.
 */
export function DemoPieceHost({
  collection,
  piece,
  data,
  initialLocale,
  guests,
  manifest,
  options,
  branding,
  hrefs,
}: DemoPieceHostProps) {
  const hash = useSyncExternalStore(subscribeToHash, readHash, () => '');
  const search = useSyncExternalStore(noopSubscribe, readSearch, () => '');
  // Sin `#id`, el invitado de ejemplo es el primero que habla el idioma de la
  // página: la demo en inglés saluda a "The Millers", no a "Familia Rodríguez".
  const sampleGuest =
    guests.find((candidate) => candidate.id === hash) ??
    guests.find((candidate) => (candidate.locale ?? data.primaryLocale) === initialLocale) ??
    guests[0];

  // El idioma elegido con el botón manda; si no, el del invitado de ejemplo.
  const [chosenLocale, setChosenLocale] = useState<Locale | null>(null);
  const guestLocale =
    hash &&
    sampleGuest?.id === hash &&
    sampleGuest.locale &&
    data.locales.includes(sampleGuest.locale)
      ? sampleGuest.locale
      : null;
  const locale = chosenLocale ?? guestLocale ?? initialLocale;

  const handleLocaleChange = useCallback(
    (next: Locale) => {
      setChosenLocale(next);
      window.history.replaceState(null, '', hrefs[next].self + window.location.hash);
    },
    [hrefs],
  );

  const storageKey = `demo-rsvp:${collection}:${sampleGuest?.id ?? 'guest'}`;
  const storedAnswer = useSyncExternalStore(
    subscribeToRsvp,
    () => readStored(storageKey),
    () => null,
  );

  const query = useMemo(() => new URLSearchParams(search), [search]);
  const stress = query.get('stress');

  // Las variantes de prueba (`?stress=`) se cargan aparte: traen el validador
  // completo y no deben pesar en una demo normal.
  const [stressed, setStressed] = useState<{ data: EventData; guest: GuestContext } | null>(null);
  useEffect(() => {
    if (!stress) return;
    let alive = true;
    void import('./check').then((check) => {
      if (!alive || !check.isDataVariant(stress)) return;
      setStressed({
        data: check.DATA_VARIANTS[stress](data),
        guest: check.variantGuest(stress, { data, guests }),
      });
    });
    return () => {
      alive = false;
    };
  }, [stress, data, guests]);
  const palette = query.get('palette');
  const accent = query.get('accent');
  const fontPair = query.get('font');
  const intro = query.get('intro');
  const motion = query.get('motion');
  const shownData = useMemo(() => {
    const shown = stressed?.data ?? data;
    // Solo pasa lo que la colección ofrece: una dirección mal escrita no rompe nada.
    const appearance = { ...shown.appearance };
    let changed = false;
    if (palette && options.palettes.includes(palette)) {
      appearance.palette = palette;
      changed = true;
    }
    // "Mi color" necesita una paleta de la biblioteca que ponga la tinta y el fondo.
    if (isHexColor(accent) && isLibraryPalette(appearance.palette)) {
      appearance.customAccent = normalizeHex(accent);
      changed = true;
    }
    if (fontPair && options.fontPairs.includes(fontPair)) {
      appearance.fontPair = fontPair;
      changed = true;
    }
    if (intro && options.intros.includes(intro)) {
      appearance.intro = intro;
      changed = true;
    }
    if (isMotionLevel(motion)) {
      appearance.motion = motion;
      changed = true;
    }
    return changed ? { ...shown, appearance } : shown;
  }, [stressed, data, palette, accent, fontPair, intro, motion, options]);

  const guest = useMemo<GuestContext | undefined>(() => {
    if (piece !== 'invitation' || !sampleGuest) return undefined;
    if (stressed) return stressed.guest;
    return {
      name: sampleGuest.name,
      passes: sampleGuest.passes,
      note: pickText(sampleGuest.note, locale, data.primaryLocale) || undefined,
    };
  }, [piece, sampleGuest, stressed, locale, data.primaryLocale]);

  const rsvp = useMemo<RsvpContext | undefined>(() => {
    if (piece !== 'invitation' || !data.rsvp.enabled) return undefined;
    return {
      answer: parseAnswer(storedAnswer),
      submit: async (answer) => {
        // Pausa breve para que se vea el estado "enviando", como en un envío real.
        await new Promise((resolve) => window.setTimeout(resolve, 700));
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(answer));
        } catch {
          // Sin almacenamiento (modo privado): la demo sigue funcionando en memoria.
        }
        window.dispatchEvent(new Event(RSVP_EVENT));
        return { ok: true };
      },
    };
  }, [piece, data.rsvp.enabled, storedAnswer, storageKey]);

  const shownLocale = shownData.locales.includes(locale) ? locale : shownData.primaryLocale;
  const { self: _self, ...links } = hrefs[shownLocale];

  return (
    <PieceHost
      // Al cambiar de invitado el formulario empieza de cero. Lo mismo cuando
      // llega una variante de prueba: la pieza se monta de nuevo con esos datos.
      key={`${sampleGuest?.id ?? 'guest'}:${stressed ? stress : 'sample'}`}
      collection={collection}
      piece={piece}
      manifest={manifest}
      data={shownData}
      locale={shownLocale}
      onLocaleChange={handleLocaleChange}
      mode="demo"
      guest={guest}
      rsvp={rsvp}
      links={links}
      branding={piece === 'invitation' ? branding[shownLocale] : undefined}
      forceReducedMotion={query.get('motion') === 'reduced'}
      forceLite={query.get('lite') === '1'}
    />
  );
}
