import type { Locale } from '@/i18n/locales';

import type { MotionLevel } from '../_runtime/motion-kit/levels';

import { getFontPair, type FontPair } from './fontPairs';
import {
  getLibraryPalette,
  isHex,
  paletteSwatches,
  resolveLibraryPalette,
  type Hex,
  type ResolvedPalette,
} from './palettes';
import type { EventData, MediaItem } from './schema';
import type { CollectionManifest, MediaSlot } from './types';

/**
 * Apariencia de un evento sobre una colección: qué paleta, tipografía,
 * apertura, secciones y medios se pintan de verdad.
 *
 * Lo que guarda el evento puede no servir para la colección (por ejemplo, al
 * cambiar de colección en el Estudio): aquí todo cae al valor por defecto del
 * manifiesto en lugar de romperse. Puro: lo usan piezas, Estudio y pruebas.
 */

export interface PaletteOption {
  id: string;
  name: Record<Locale, string>;
  /** Colores de muestra para el selector. */
  swatches: string[];
  source: 'collection' | 'library';
}

/** Todas las paletas que ofrece la colección: primero las propias, luego las de la biblioteca. */
export function collectionPalettes(
  manifest: Pick<CollectionManifest, 'palettes' | 'libraryPalettes'>,
): PaletteOption[] {
  const own = manifest.palettes.map<PaletteOption>((palette) => ({
    id: palette.id,
    name: palette.name,
    swatches: palette.swatches,
    source: 'collection',
  }));
  const library = manifest.libraryPalettes.flatMap<PaletteOption>((id) => {
    const palette = getLibraryPalette(id);
    return palette
      ? [{ id, name: palette.name, swatches: paletteSwatches(palette), source: 'library' }]
      : [];
  });
  return [...own, ...library];
}

export const collectionPaletteIds = (
  manifest: Pick<CollectionManifest, 'palettes' | 'libraryPalettes'>,
): string[] => [...manifest.palettes.map((palette) => palette.id), ...manifest.libraryPalettes];

type AppearanceManifest = Pick<
  CollectionManifest,
  | 'palettes'
  | 'libraryPalettes'
  | 'defaultPalette'
  | 'customAccent'
  | 'fontPairs'
  | 'defaultFontPair'
  | 'intros'
  | 'defaultIntro'
  | 'motionLevels'
>;

export interface ResolvedAppearance {
  /** Id de la paleta que se pinta (va en `data-palette`). */
  paletteId: string;
  /**
   * Colores de la paleta si viene de la biblioteca (con "Mi color" aplicado).
   * `undefined` si es una paleta propia de la colección: esa vive en su CSS.
   */
  palette?: ResolvedPalette;
  /** "Mi color" aplicado, si la colección lo admite. */
  customAccent?: Hex;
  fontPair: FontPair | undefined;
  fontPairId: string;
  intro: string;
  /** Nivel que pidió el anfitrión (el invitado y su dispositivo pueden bajarlo). */
  motion: MotionLevel;
}

export function resolveAppearance(
  manifest: AppearanceManifest,
  appearance: EventData['appearance'],
): ResolvedAppearance {
  const ids = collectionPaletteIds(manifest);
  const wanted = appearance.palette;
  let paletteId = wanted && ids.includes(wanted) ? wanted : manifest.defaultPalette;

  const customAccent =
    manifest.customAccent && isHex(appearance.customAccent) ? appearance.customAccent : undefined;
  // "Mi color" necesita una paleta de la biblioteca de la que tomar tinta y fondo.
  if (customAccent && !getLibraryPalette(paletteId)) {
    paletteId = manifest.libraryPalettes[0] ?? paletteId;
  }

  const fontPairId =
    appearance.fontPair && manifest.fontPairs.includes(appearance.fontPair)
      ? appearance.fontPair
      : manifest.defaultFontPair;
  const intro =
    appearance.intro && manifest.intros.some((candidate) => candidate.id === appearance.intro)
      ? appearance.intro
      : manifest.defaultIntro;

  return {
    paletteId,
    palette: resolveLibraryPalette(paletteId, customAccent),
    customAccent,
    fontPair: getFontPair(fontPairId),
    fontPairId,
    intro,
    motion: appearance.motion,
  };
}

export interface ResolvedSection {
  id: string;
  fixed: boolean;
  visible: boolean;
}

/**
 * Secciones de la página del evento en el orden en que se pintan. Parte del
 * orden de la colección, aplica el del anfitrión (si el diseño lo permite) y su
 * visibilidad. Las fijas siempre se ven y nunca se mueven: conservan su lugar y
 * las demás se ordenan entre sí a su alrededor.
 */
export function resolveSections(
  manifest: Pick<CollectionManifest, 'sections' | 'sectionsReorderable'>,
  appearance: Pick<EventData['appearance'], 'sections'>,
): ResolvedSection[] {
  const chosen = new Map(
    appearance.sections.map((section, index) => [section.id, { ...section, index }]),
  );
  const resolved = manifest.sections.map((section, index) => {
    const choice = chosen.get(section.id);
    return {
      id: section.id,
      fixed: section.fixed,
      visible: section.fixed ? true : (choice?.visible ?? true),
      // Las que el anfitrión no mencionó conservan su lugar relativo, al final de las suyas.
      order: choice ? choice.index : appearance.sections.length + index,
    };
  });
  let ordered = resolved;
  if (manifest.sectionsReorderable) {
    // Solo se reparten los lugares de las que se pueden mover (el orden es estable).
    const movable = resolved.filter((section) => !section.fixed).sort((a, b) => a.order - b.order);
    let next = 0;
    ordered = resolved.map((section) => (section.fixed ? section : (movable[next++] ?? section)));
  }
  return ordered.map(({ order: _order, ...section }) => section);
}

/** `true` si la sección se pinta según lo que eligió el anfitrión en el Estudio. */
export function isSectionVisible(
  appearance: Pick<EventData['appearance'], 'sections'>,
  id: string,
): boolean {
  return appearance.sections.find((section) => section.id === id)?.visible ?? true;
}

/** Secciones del esquema que se apagan con su interruptor `enabled`. */
const SWITCHED_SECTIONS = [
  'countdown',
  'story',
  'schedule',
  'dressCode',
  'gifts',
  'lodging',
  'notes',
  'gallery',
  'music',
  'closing',
] as const satisfies readonly (keyof EventData['sections'])[];

type SwitchedSection = (typeof SWITCHED_SECTIONS)[number];

const isSwitchedSection = (id: string): id is SwitchedSection =>
  (SWITCHED_SECTIONS as readonly string[]).includes(id);

/**
 * Datos del evento con las secciones que el anfitrión ocultó en el Estudio ya
 * apagadas, para que ocultar funcione en todas las colecciones (también en las
 * que no leen `appearance.sections`).
 *
 * - Las secciones con interruptor en el esquema quedan con `enabled: false`.
 * - `court` (corte de honor) vacía `damas` y `chambelanes`.
 * - Un id sin equivalente en el esquema (`hero`, `venues`, uno desconocido) se ignora.
 * - Las secciones fijas de la colección (`fixed`, si se pasan) nunca se ocultan.
 *
 * Si no hay nada que apagar devuelve EL MISMO objeto: un evento que no usa
 * `appearance.sections` se pinta exactamente igual que antes.
 */
export function applySectionVisibility(data: EventData, fixed: readonly string[] = []): EventData {
  const hidden = data.appearance.sections
    .filter((section) => !section.visible && !fixed.includes(section.id))
    .map((section) => section.id);
  if (hidden.length === 0) return data;

  let sections = data.sections;
  for (const id of hidden) {
    if (isSwitchedSection(id) && sections[id].enabled) {
      sections = { ...sections, [id]: { ...sections[id], enabled: false } };
    }
  }
  const emptyCourt =
    hidden.includes('court') && (data.damas.length > 0 || data.chambelanes.length > 0);

  if (sections === data.sections && !emptyCourt) return data;
  return {
    ...data,
    sections,
    ...(emptyCourt ? { damas: [], chambelanes: [] } : null),
  };
}

const accepts = (slot: MediaSlot, item: MediaItem): boolean =>
  slot.kind === 'image|video'
    ? item.kind === 'image' || item.kind === 'video'
    : slot.kind === item.kind;

/**
 * Medios del anfitrión para un espacio, ya filtrados: solo los tipos que el
 * espacio admite y como mucho `max`. Un video sin póster no se entrega.
 */
export function mediaForSlot(
  manifest: Pick<CollectionManifest, 'mediaSlots'>,
  appearance: Pick<EventData['appearance'], 'media'>,
  slotId: string,
): MediaItem[] {
  const slot = manifest.mediaSlots.find((candidate) => candidate.id === slotId);
  if (!slot || slot.kind === 'none') return [];
  return (appearance.media[slotId] ?? [])
    .filter((item) => accepts(slot, item) && (item.kind !== 'video' || Boolean(item.poster)))
    .slice(0, slot.max ?? 1);
}

/** Espacios obligatorios que siguen vacíos: el evento no está listo para publicarse. */
export function missingRequiredMedia(
  manifest: Pick<CollectionManifest, 'mediaSlots'>,
  appearance: Pick<EventData['appearance'], 'media'>,
): MediaSlot[] {
  return manifest.mediaSlots.filter(
    (slot) =>
      slot.requirement === 'required' && mediaForSlot(manifest, appearance, slot.id).length === 0,
  );
}

/**
 * Al cambiar de colección: qué espacios de medios llenos se pierden porque la
 * colección nueva no tiene un espacio con ese id que admita esos archivos.
 */
export function mediaLostOnSwitch(
  next: Pick<CollectionManifest, 'mediaSlots'>,
  appearance: Pick<EventData['appearance'], 'media'>,
): string[] {
  return Object.entries(appearance.media)
    .filter(
      ([slotId, items]) => items.length > 0 && mediaForSlot(next, appearance, slotId).length === 0,
    )
    .map(([slotId]) => slotId);
}

/** Etiqueta de medios para el catálogo. */
export function mediaLabel(
  manifest: Pick<CollectionManifest, 'mediaSlots'>,
): 'photos' | 'video' | 'illustration' {
  const real = manifest.mediaSlots.filter((slot) => slot.kind !== 'none');
  if (real.some((slot) => slot.kind === 'video' || slot.kind === 'image|video')) return 'video';
  return real.some((slot) => slot.kind === 'image') ? 'photos' : 'illustration';
}
