import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Contraluz: un sol que recorta el texto a contraluz. Boda.
 * Lo que la plataforma sabe de la colección sin cargar sus piezas.
 */
export const manifest: CollectionManifest = {
  slug: 'contraluz',
  version: '1.0.0',
  name: { es: 'Contraluz', en: 'Contraluz' },
  tagline: {
    es: 'Un sol que recorta sus nombres a contraluz',
    en: 'A sun that cuts your names out against the light',
  },
  description: {
    es: 'Amanecer de apertura, un sol que sigue al dedo y tipografía editorial. Para bodas al atardecer, frente al agua o en la montaña.',
    en: 'A sunrise opening, a sun that follows your finger and editorial type. For weddings at sunset, by the water or in the mountains.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site'],
  tier: 'standard',
  palettes: [
    {
      id: 'atardecer',
      name: { es: 'Atardecer', en: 'Sunset' },
      swatches: ['#0A1210', '#1D362C', '#E7EEE8', '#FFC4B0', '#FF5A36'],
    },
  ],
  defaultPalette: 'atardecer',
  fonts: [
    { family: 'Bodoni Moda', role: 'display', preload: true },
    { family: 'Hanken Grotesk', role: 'text', preload: true },
    { family: 'DM Mono', role: 'mono', preload: false },
  ],
  thumbnails,
};
