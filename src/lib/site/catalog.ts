import { getLibraryPalette, readableOn } from '@/collections/_contract/palettes';
import { collectionPalettes } from '@/collections/_contract/appearance';
import type { CollectionManifest, MediaSlot } from '@/collections/_contract/types';
import type { Locale } from '@/i18n/locales';

import { collectionLiveAccent } from './collection-accent';
import { SITE_INK, SITE_IVORY, type LiveAccent } from './live-accent';

/**
 * Datos del catálogo y de la página de colección que se calculan en el servidor
 * a partir del manifiesto y viajan ya resueltos al navegador (nunca el
 * manifiesto entero). Puro: tiene pruebas en `catalog.test.ts`.
 */

/** Qué medios del anfitrión lleva la colección: la etiqueta de la tarjeta. */
export type MediaTag = 'video' | 'photos' | 'art';

/**
 * - `video`: algún espacio admite video.
 * - `photos`: algún espacio admite fotos (obligatorias u opcionales).
 * - `art`: todo es ilustración de la colección.
 */
export function mediaTagFor(slots: readonly Pick<MediaSlot, 'kind'>[]): MediaTag {
  if (slots.some((slot) => slot.kind === 'video' || slot.kind === 'image|video')) return 'video';
  if (slots.some((slot) => slot.kind === 'image')) return 'photos';
  return 'art';
}

/** Una paleta de la colección, lista para pintar un punto y re-teñir una tarjeta. */
export interface SitePalette {
  id: string;
  name: string;
  /** Fondo de la pieza con esa paleta (oscuro o claro, según el tono de la colección). */
  bg: string;
  /** Texto legible sobre `bg`. */
  fg: string;
  /** Color de firma, tal cual: solo para el punto y los brillos. */
  dot: string;
  /** Acento vivo del sitio (ya con guarda de contraste sobre la tinta). */
  accent: LiveAccent;
}

type PaletteManifest = Pick<
  CollectionManifest,
  'palettes' | 'libraryPalettes' | 'defaultPalette' | 'tone'
>;

/** Las paletas de una colección, con la suya por defecto primero. */
export function sitePalettes(manifest: PaletteManifest, locale: Locale): SitePalette[] {
  const palettes = collectionPalettes(manifest).map<SitePalette>((option) => {
    const library = getLibraryPalette(option.id);
    // Las muestras de una paleta propia van "del más oscuro al acento".
    const bg = library
      ? manifest.tone === 'dark'
        ? library.ink
        : library.base
      : (option.swatches[0] ?? SITE_INK);
    const dot = library ? library.accent : (option.swatches.at(-1) ?? SITE_IVORY);
    return {
      id: option.id,
      name: option.name[locale],
      bg,
      fg: readableOn(bg, { ink: SITE_INK, base: SITE_IVORY }),
      dot,
      accent: collectionLiveAccent(manifest, option.id),
    };
  });
  return palettes.sort(
    (a, b) => Number(b.id === manifest.defaultPalette) - Number(a.id === manifest.defaultPalette),
  );
}

/** Lo que se puede elegir en una demo desde el sitio. */
export interface DemoPicks {
  palette?: string;
  font?: string;
  intro?: string;
}

/**
 * Dirección de una demo con lo elegido (`?palette=`, `?font=`, `?intro=`). Lo
 * que coincide con el valor por defecto de la colección no se escribe: la
 * dirección queda limpia y el navegador reutiliza la demo que ya tiene.
 */
export function demoSrc(base: string, picks: DemoPicks, defaults: DemoPicks = {}): string {
  const query = new URLSearchParams();
  for (const key of ['palette', 'font', 'intro'] as const) {
    const value = picks[key];
    if (value && value !== defaults[key]) query.set(key, value);
  }
  const text = query.toString();
  return text ? `${base}?${text}` : base;
}

/** Lo mínimo que el filtro necesita saber de una tarjeta. */
export interface Filterable {
  types: readonly string[];
  styles: readonly string[];
}

/** Tarjetas que pasan el filtro. `null` es "todas". */
export function filterCards<T extends Filterable>(
  cards: readonly T[],
  type: string | null,
  style: string | null,
): T[] {
  return cards.filter(
    (card) =>
      (type === null || card.types.includes(type)) &&
      (style === null || card.styles.includes(style)),
  );
}

/** Estilos que tienen alguna tarjeta del tipo de evento elegido, en el orden dado. */
export function stylesFor<T extends Filterable>(
  cards: readonly T[],
  type: string | null,
  order: readonly string[],
): string[] {
  const present = new Set(filterCards(cards, type, null).flatMap((card) => card.styles));
  return order.filter((style) => present.has(style));
}
