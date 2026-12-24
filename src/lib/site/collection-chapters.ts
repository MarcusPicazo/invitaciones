import type { DemoPiece } from '@/collections/_contract/demo';
import type { CollectionSlug } from '@/collections/_contract/registry';

/**
 * Capítulos de la página de colección (sección 5 de `docs/ETAPA-2-5-SITIO.md`)
 * y qué muestra el teléfono en cada uno.
 *
 * Los textos propios de cada colección (apertura, firma de scroll, momento wow)
 * viven en `messages/*.json`, en `CollectionChapters.<slug>`. Aquí solo va a
 * dónde mira el teléfono: la pieza y, si se puede, la sección de la página del
 * evento (`data-section` de la pieza) hasta la que se desplaza solo.
 *
 * Al sumar una colección, TypeScript pide su entrada aquí y sus textos en
 * `messages` (hay una prueba que lo comprueba en los dos idiomas).
 */
export const CHAPTER_IDS = [
  'opening',
  'signature',
  'wow',
  'includes',
  'media',
  'palettes',
] as const;
export type ChapterId = (typeof CHAPTER_IDS)[number];

export interface ChapterTarget {
  piece: DemoPiece;
  section?: string;
}

const invitation: ChapterTarget = { piece: 'invitation' };
const site = (section?: string): ChapterTarget => ({ piece: 'site', section });

/** Dónde vive la firma de scroll y el momento wow de cada colección. */
export const COLLECTION_TARGETS: Record<
  CollectionSlug,
  { signature: ChapterTarget; wow: ChapterTarget }
> = {
  contraluz: { signature: site(), wow: invitation },
  'quince-vueltas': { signature: site(), wow: invitation },
  velo: { signature: site('story'), wow: site('countdown') },
  'jardin-nocturno': { signature: site('story'), wow: invitation },
  carta: { signature: site('venues'), wow: invitation },
  marea: { signature: site('travel'), wow: invitation },
  constelacion: { signature: site(), wow: invitation },
  petalos: { signature: site('story'), wow: invitation },
  piedra: { signature: site('countdown'), wow: site('venues') },
  'corona-de-luz': { signature: site('court'), wow: invitation },
  'neon-dulce': { signature: site('gallery'), wow: invitation },
  promocion: { signature: site('story'), wow: invitation },
};

/** Numerales de capítulo, en la voz mono. */
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'] as const;
