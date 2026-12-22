import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Manifiesto: lo que la plataforma sabe de la colección sin cargar sus piezas.
 * Cambia cada valor. `slug` debe ser igual al nombre de la carpeta.
 */
export const manifest: CollectionManifest = {
  slug: 'quince-vueltas',
  version: '1.0.0',
  name: { es: 'Quince Vueltas', en: 'Quince Vueltas' },
  tagline: {
    es: 'Punto de partida para una colección nueva',
    en: 'Starting point for a new collection',
  },
  description: {
    es: 'Colección mínima que cumple el contrato. Cópiala y dale tu propio diseño.',
    en: 'A minimal collection that meets the contract. Copy it and make the design yours.',
  },
  eventTypes: ['wedding', 'quince'],
  pieces: ['invitation', 'site'],
  tier: 'standard',
  palettes: [
    {
      id: 'noche',
      name: { es: 'Noche', en: 'Night' },
      swatches: ['#101418', '#f3efe7', '#d9a441'],
    },
    {
      id: 'dia',
      name: { es: 'Día', en: 'Day' },
      swatches: ['#f6f2ea', '#1c1f24', '#b4541f'],
    },
  ],
  defaultPalette: 'noche',
  fonts: [
    { family: 'Newsreader', role: 'display', preload: true },
    { family: 'Figtree', role: 'text', preload: true },
  ],
  thumbnails,
};
