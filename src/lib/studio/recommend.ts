import {
  collectionPalettes,
  mediaLabel,
  type PaletteOption,
} from '@/collections/_contract/appearance';
import {
  getLibraryPalette,
  hexToHsl,
  isHex,
  luminance,
  type Hex,
} from '@/collections/_contract/palettes';
import type { EventType } from '@/collections/_contract/schema';
import type { CollectionManifest, StyleTag } from '@/collections/_contract/types';

/**
 * "Guíame": con cinco respuestas (tipo de evento, ambiente, de día o de noche,
 * con fotos o pura ilustración y color favorito) ordena las colecciones y elige
 * la paleta de cada una. Lógica pura: no conoce ninguna colección por su nombre,
 * solo lee los manifiestos, así que sirve igual con dos colecciones que con doce.
 */

export const GUIDE_MOODS = ['elegant', 'romantic', 'modern', 'festive', 'natural'] as const;
export type GuideMood = (typeof GUIDE_MOODS)[number];

export const GUIDE_LIGHTS = ['day', 'night'] as const;
export type GuideLight = (typeof GUIDE_LIGHTS)[number];

export const GUIDE_MEDIA = ['photos', 'illustration'] as const;
export type GuideMedia = (typeof GUIDE_MEDIA)[number];

/** Muestras de la pregunta "color favorito". El `id` da su nombre traducido. */
export const GUIDE_COLORS = [
  { id: 'gold', hex: '#D4B46A' },
  { id: 'blush', hex: '#E8A5B3' },
  { id: 'fuchsia', hex: '#E4007C' },
  { id: 'red', hex: '#B5121B' },
  { id: 'coral', hex: '#F0703C' },
  { id: 'green', hex: '#3F7D5C' },
  { id: 'blue', hex: '#2546C8' },
  { id: 'purple', hex: '#8748F2' },
] as const satisfies readonly { id: string; hex: Hex }[];
export type GuideColorId = (typeof GUIDE_COLORS)[number]['id'];

export interface GuideAnswers {
  eventType?: EventType;
  mood?: GuideMood;
  light?: GuideLight;
  media?: GuideMedia;
  /** Color favorito, `#RRGGBB`. */
  color?: Hex;
}

/** Por qué se recomienda una colección. La interfaz lo traduce. */
export type RecommendReason = 'eventType' | 'mood' | 'light' | 'media' | 'color';

export interface Recommendation {
  slug: string;
  /** Paleta de la colección que mejor va con el color y la luz elegidos. */
  palette: string;
  /** De 0 a 100: qué tanto encaja con lo respondido. */
  score: number;
  reasons: RecommendReason[];
}

/** Lo que `recommend` lee de un manifiesto. */
export type RecommendManifest = Pick<
  CollectionManifest,
  | 'slug'
  | 'eventTypes'
  | 'style'
  | 'tone'
  | 'mediaSlots'
  | 'palettes'
  | 'libraryPalettes'
  | 'defaultPalette'
>;

// ── Ambiente ──────────────────────────────────────────────────────────────

/** Qué tanto se parece cada etiqueta de estilo a un ambiente (0 a 1). */
const MOOD_STYLES: Record<GuideMood, Partial<Record<StyleTag, number>>> = {
  elegant: { editorial: 1, clasica: 1, arquitectonica: 0.8, nocturna: 0.5, romantica: 0.4 },
  romantic: { romantica: 1, botanica: 0.8, clasica: 0.7, playa: 0.4 },
  modern: { neon: 1, arquitectonica: 0.8, editorial: 0.7, graduacion: 0.6, fiesta: 0.3 },
  festive: { fiesta: 1, neon: 0.9, graduacion: 0.5 },
  natural: { botanica: 1, playa: 1, romantica: 0.3 },
};

function moodFit(manifest: Pick<RecommendManifest, 'style'>, mood: GuideMood): number {
  return Math.max(0, ...manifest.style.map((tag) => MOOD_STYLES[mood][tag] ?? 0));
}

// ── Tipo de evento ────────────────────────────────────────────────────────

/** Tipos de evento hermanos: una colección de uno sirve, a medias, para el otro. */
const RELATED_TYPES: Partial<Record<EventType, readonly EventType[]>> = {
  quince: ['sweet16'],
  sweet16: ['quince'],
};

function eventFit(manifest: Pick<RecommendManifest, 'eventTypes'>, type: EventType): number {
  if (manifest.eventTypes.includes(type)) return 1;
  return (RELATED_TYPES[type] ?? []).some((related) => manifest.eventTypes.includes(related))
    ? 0.5
    : 0;
}

// ── Luz ───────────────────────────────────────────────────────────────────

function collectionLightFit(
  manifest: Pick<RecommendManifest, 'tone' | 'style'>,
  light: GuideLight,
): number {
  if (light === 'night') {
    if (manifest.tone !== 'dark') return manifest.style.includes('nocturna') ? 0.5 : 0;
    return manifest.style.includes('nocturna') ? 1 : 0.8;
  }
  if (manifest.tone !== 'light') return 0;
  return manifest.style.some((tag) => tag === 'playa' || tag === 'botanica') ? 1 : 0.8;
}

/** Por debajo de esta luminancia un color cuenta como fondo oscuro. */
const DARK_LUMINANCE = 0.18;

/**
 * Color de firma de una paleta. En las de la biblioteca es `accent`; en las
 * propias de la colección, la última muestra (van "del más oscuro al acento").
 */
export function paletteAccent(option: Pick<PaletteOption, 'id' | 'swatches'>): string | undefined {
  return getLibraryPalette(option.id)?.accent ?? option.swatches.at(-1);
}

/**
 * Si la paleta es "de noche" (fondos oscuros) o "de día". En las de la
 * biblioteca lo dice su tono suave; en las propias, su primera muestra.
 */
export function paletteLight(option: Pick<PaletteOption, 'id' | 'swatches'>): GuideLight {
  const reference = getLibraryPalette(option.id)?.soft ?? option.swatches[0];
  return reference && luminance(reference) < DARK_LUMINANCE ? 'night' : 'day';
}

// ── Color ─────────────────────────────────────────────────────────────────

/** Por debajo de esta saturación un color es un gris: su tono no significa nada. */
const GRAY_SATURATION = 0.1;
/** A partir de esta saturación el tono de un color se toma tal cual. */
const FULL_HUE_SATURATION = 0.3;
/** Parecido de tono que se supone cuando uno de los dos colores casi no tiene. */
const UNKNOWN_HUE = 0.3;

/** Distancia entre dos tonos, en grados (0 a 180). */
export function hueDistance(a: number, b: number): number {
  const delta = Math.abs(a - b) % 360;
  return delta > 180 ? 360 - delta : delta;
}

/**
 * Qué tan parecidos son dos colores (0 a 1). Manda el tono; saturación y luz
 * solo desempatan. El tono pesa menos cuanto más apagado es un color (un verde
 * salvia sigue siendo verde, pero menos); dos grises se parecen entre sí.
 */
export function colorCloseness(a: string, b: string): number {
  const [hueA, satA, lightA] = hexToHsl(a);
  const [hueB, satB, lightB] = hexToHsl(b);
  let hue = 1;
  if (Math.max(satA, satB) >= GRAY_SATURATION) {
    const confidence = Math.min(1, Math.min(satA, satB) / FULL_HUE_SATURATION);
    const similarity = 1 - hueDistance(hueA, hueB) / 180;
    hue = confidence * similarity + (1 - confidence) * UNKNOWN_HUE;
  }
  return 0.76 * hue + 0.12 * (1 - Math.abs(satA - satB)) + 0.12 * (1 - Math.abs(lightA - lightB));
}

/** A partir de este parecido, el color favorito cuenta como motivo. */
const COLOR_REASON = 0.78;

export interface PalettePick {
  id: string;
  /** Parecido del color de firma con el color elegido (0 a 1). Cero si no eligió color. */
  colorFit: number;
  /** 1 si la paleta encaja con día/noche, 0 si no o si no se eligió. */
  lightFit: number;
}

/**
 * La paleta de la colección que mejor va con lo elegido: el color de firma más
 * cercano en tono y, entre parecidas, la que encaja con día o noche. Sin color
 * ni luz, la paleta por defecto de la colección.
 */
export function pickPalette(
  manifest: Pick<RecommendManifest, 'palettes' | 'libraryPalettes' | 'defaultPalette'>,
  { color, light }: Pick<GuideAnswers, 'color' | 'light'>,
): PalettePick {
  const wanted = isHex(color) ? color : undefined;
  let best: (PalettePick & { rank: number }) | undefined;
  for (const option of collectionPalettes(manifest)) {
    const accent = paletteAccent(option);
    const colorFit = wanted && accent ? colorCloseness(accent, wanted) : 0;
    const lightFit = light && paletteLight(option) === light ? 1 : 0;
    // Empate: gana la paleta por defecto y, después, el orden del manifiesto.
    const rank =
      colorFit * 0.72 + lightFit * 0.28 + (option.id === manifest.defaultPalette ? 0.001 : 0);
    if (!best || rank > best.rank) best = { id: option.id, colorFit, lightFit, rank };
  }
  if (!best) return { id: manifest.defaultPalette, colorFit: 0, lightFit: 0 };
  return { id: best.id, colorFit: best.colorFit, lightFit: best.lightFit };
}

// ── Recomendación ─────────────────────────────────────────────────────────

/** Cuánto pesa cada respuesta en la puntuación. */
const WEIGHTS = { eventType: 40, mood: 24, media: 14, light: 12, color: 10 } as const;

function mediaFit(manifest: Pick<RecommendManifest, 'mediaSlots'>, media: GuideMedia): number {
  const label = mediaLabel(manifest);
  return (media === 'illustration') === (label === 'illustration') ? 1 : 0;
}

/**
 * Ordena las colecciones según las respuestas, de la que mejor encaja a la que
 * menos, cada una con su paleta ya elegida.
 *
 * - Si alguna colección es del tipo de evento elegido, solo se devuelven esas
 *   (o, si no hay, las de un tipo hermano: XV años ↔ Sweet 16). Si ninguna
 *   sirve para ese tipo, se devuelven todas ordenadas por lo demás.
 * - Los empates conservan el orden del catálogo (el de `manifests`).
 */
export function recommend(
  answers: GuideAnswers,
  manifests: readonly RecommendManifest[],
): Recommendation[] {
  const { eventType, mood, light, media } = answers;
  const color = isHex(answers.color) ? answers.color : undefined;

  const bestEventFit = eventType
    ? Math.max(0, ...manifests.map((manifest) => eventFit(manifest, eventType)))
    : 0;
  const candidates =
    eventType && bestEventFit > 0
      ? manifests.filter((manifest) => eventFit(manifest, eventType) === bestEventFit)
      : manifests;

  const possible =
    (eventType ? WEIGHTS.eventType : 0) +
    (mood ? WEIGHTS.mood : 0) +
    (media ? WEIGHTS.media : 0) +
    (light ? WEIGHTS.light : 0) +
    (color ? WEIGHTS.color : 0);

  const scored = candidates.map((manifest, index) => {
    const palette = pickPalette(manifest, { color, light });
    const fits = {
      eventType: eventType ? eventFit(manifest, eventType) : 0,
      mood: mood ? moodFit(manifest, mood) : 0,
      media: media ? mediaFit(manifest, media) : 0,
      // La luz la dan la colección (su fondo) y, en menor medida, la paleta.
      light: light ? collectionLightFit(manifest, light) * 0.7 + palette.lightFit * 0.3 : 0,
      color: color ? palette.colorFit : 0,
    };
    const points =
      fits.eventType * WEIGHTS.eventType +
      fits.mood * WEIGHTS.mood +
      fits.media * WEIGHTS.media +
      fits.light * WEIGHTS.light +
      fits.color * WEIGHTS.color;

    const reasons: RecommendReason[] = [];
    if (fits.eventType === 1) reasons.push('eventType');
    if (fits.mood >= 0.7) reasons.push('mood');
    if (fits.light >= 0.7) reasons.push('light');
    if (fits.media === 1) reasons.push('media');
    if (fits.color >= COLOR_REASON) reasons.push('color');

    return {
      slug: manifest.slug,
      palette: palette.id,
      score: possible > 0 ? Math.round((points / possible) * 100) : 0,
      reasons,
      points,
      index,
    };
  });

  return scored
    .sort((a, b) => b.points - a.points || a.index - b.index)
    .map(({ slug, palette, score, reasons }) => ({ slug, palette, score, reasons }));
}

/** Tipos de evento para los que existe al menos una colección, en el orden de `order`. */
export function availableEventTypes(
  manifests: readonly Pick<RecommendManifest, 'eventTypes'>[],
  order: readonly EventType[],
): EventType[] {
  return order.filter((type) => manifests.some((manifest) => manifest.eventTypes.includes(type)));
}

const isOneOf = <T extends string>(options: readonly T[], value: unknown): value is T =>
  typeof value === 'string' && (options as readonly string[]).includes(value);

/**
 * Lee las respuestas guardadas (texto JSON de `sessionStorage`). Lo que no se
 * reconoce se descarta: nunca lanza.
 */
export function parseGuideAnswers(
  raw: string | null,
  eventTypes: readonly EventType[],
): GuideAnswers {
  if (!raw) return {};
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return {};
  }
  if (typeof value !== 'object' || value === null) return {};
  const input = value as Record<string, unknown>;
  const answers: GuideAnswers = {};
  if (isOneOf(eventTypes, input.eventType)) answers.eventType = input.eventType;
  if (isOneOf(GUIDE_MOODS, input.mood)) answers.mood = input.mood;
  if (isOneOf(GUIDE_LIGHTS, input.light)) answers.light = input.light;
  if (isOneOf(GUIDE_MEDIA, input.media)) answers.media = input.media;
  if (isHex(input.color)) answers.color = input.color;
  return answers;
}
