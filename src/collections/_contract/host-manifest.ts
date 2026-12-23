import type { CollectionManifest } from './types';

/**
 * Lo que `PieceHost` necesita saber del manifiesto. Se lo pasa quien lo monta
 * (una página del servidor), para no cargar en el navegador los manifiestos de
 * todas las colecciones.
 */
export type HostManifest = Pick<
  CollectionManifest,
  'motionLevels' | 'sections' | 'sectionOrder' | 'mediaSlots'
>;

/** Recorta un manifiesto a lo que viaja al navegador con `PieceHost`. */
export function hostManifest(manifest: CollectionManifest): HostManifest {
  const { motionLevels, sections, sectionOrder, mediaSlots } = manifest;
  return { motionLevels, sections, sectionOrder, mediaSlots };
}
