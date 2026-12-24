import { getLibraryPalette } from '@/collections/_contract/palettes';
import type { CollectionManifest } from '@/collections/_contract/types';

import { BRAND_ACCENT, resolveLiveAccent, type LiveAccent } from './live-accent';

/**
 * Acento vivo de una colección con una de sus paletas (por defecto, la suya).
 *
 * - Paleta de la biblioteca: su `accent`, con `accent2` de apoyo.
 * - Paleta propia de la colección: sus muestras van "del más oscuro al acento",
 *   así que el acento es la última y el apoyo la penúltima.
 *
 * Se calcula en el servidor y se pasa ya resuelto a los componentes de cliente,
 * para no mandar los manifiestos al navegador.
 */
export function collectionLiveAccent(
  manifest: Pick<CollectionManifest, 'palettes' | 'defaultPalette'>,
  paletteId: string = manifest.defaultPalette,
): LiveAccent {
  const library = getLibraryPalette(paletteId);
  if (library) return resolveLiveAccent(library.accent, library.accent2);
  const own = manifest.palettes.find((palette) => palette.id === paletteId);
  const accent = own?.swatches.at(-1);
  return accent ? resolveLiveAccent(accent, own?.swatches.at(-2)) : BRAND_ACCENT;
}
