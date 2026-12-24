import { manifest as carta } from '../carta/manifest';
import { manifest as constelacion } from '../constelacion/manifest';
import { manifest as contraluz } from '../contraluz/manifest';
import { manifest as coronaDeLuz } from '../corona-de-luz/manifest';
import { manifest as jardinNocturno } from '../jardin-nocturno/manifest';
import { manifest as marea } from '../marea/manifest';
import { manifest as neonDulce } from '../neon-dulce/manifest';
import { manifest as petalos } from '../petalos/manifest';
import { manifest as piedra } from '../piedra/manifest';
import { manifest as promocion } from '../promocion/manifest';
import { manifest as quinceVueltas } from '../quince-vueltas/manifest';
import { manifest as velo } from '../velo/manifest';

import type { EventType, PieceId } from './schema';
import type { CollectionEntry, CollectionManifest } from './types';

/**
 * Registro de colecciones.
 *
 * Aquí solo vive lo ligero: el manifiesto de cada colección y cómo cargar sus
 * datos de ejemplo. Las piezas (el diseño, que es lo pesado) se cargan por
 * separado y bajo demanda en `pieces.tsx`: abrir una colección no descarga las otras.
 *
 * Para sumar una colección: una entrada aquí y otra en `pieces.tsx`.
 * El orden de esta lista es el orden del catálogo.
 */
export const registry = {
  contraluz: {
    manifest: contraluz,
    loadSample: () => import('../contraluz/sample-data').then((module) => module.sample),
  },
  'quince-vueltas': {
    manifest: quinceVueltas,
    loadSample: () => import('../quince-vueltas/sample-data').then((module) => module.sample),
  },
  velo: {
    manifest: velo,
    loadSample: () => import('../velo/sample-data').then((module) => module.sample),
  },
  'jardin-nocturno': {
    manifest: jardinNocturno,
    loadSample: () => import('../jardin-nocturno/sample-data').then((module) => module.sample),
  },
  carta: {
    manifest: carta,
    loadSample: () => import('../carta/sample-data').then((module) => module.sample),
  },
  marea: {
    manifest: marea,
    loadSample: () => import('../marea/sample-data').then((module) => module.sample),
  },
  constelacion: {
    manifest: constelacion,
    loadSample: () => import('../constelacion/sample-data').then((module) => module.sample),
  },
  petalos: {
    manifest: petalos,
    loadSample: () => import('../petalos/sample-data').then((module) => module.sample),
  },
  piedra: {
    manifest: piedra,
    loadSample: () => import('../piedra/sample-data').then((module) => module.sample),
  },
  'corona-de-luz': {
    manifest: coronaDeLuz,
    loadSample: () => import('../corona-de-luz/sample-data').then((module) => module.sample),
  },
  'neon-dulce': {
    manifest: neonDulce,
    loadSample: () => import('../neon-dulce/sample-data').then((module) => module.sample),
  },
  promocion: {
    manifest: promocion,
    loadSample: () => import('../promocion/sample-data').then((module) => module.sample),
  },
} satisfies Record<string, CollectionEntry>;

export type CollectionSlug = keyof typeof registry;

export const collectionSlugs = Object.keys(registry) as CollectionSlug[];

export function isCollectionSlug(value: unknown): value is CollectionSlug {
  return typeof value === 'string' && Object.hasOwn(registry, value);
}

export function getCollection(slug: CollectionSlug): CollectionEntry {
  return registry[slug];
}

/** Manifiestos en el orden del catálogo. Con `eventType` filtra por tipo de evento. */
export function listCollections(eventType?: EventType): CollectionManifest[] {
  const manifests = collectionSlugs.map((slug) => registry[slug].manifest);
  return eventType
    ? manifests.filter((manifest) => manifest.eventTypes.includes(eventType))
    : manifests;
}

/** `true` si la colección implementa la pieza. */
export function collectionHasPiece(slug: CollectionSlug, piece: PieceId): boolean {
  return registry[slug].manifest.pieces.includes(piece);
}
