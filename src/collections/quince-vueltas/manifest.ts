import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Quince Vueltas: quince anillos que giran, uno por cada vuelta al sol.
 * Colección para XV años (invitación y página del evento).
 */
export const manifest: CollectionManifest = {
  slug: 'quince-vueltas',
  version: '1.0.0',
  name: { es: 'Quince Vueltas', en: 'Quince Vueltas' },
  tagline: {
    es: 'Quince anillos que giran, uno por cada vuelta al sol',
    en: 'Fifteen spinning rings, one for every lap around the sun',
  },
  description: {
    es: 'Rosa mexicano, tipografía enorme y quince anillos de luz que se pueden arrastrar. Abre con un contador del 01 al 15 y cierra con un pase de pista sellado y confeti.',
    en: 'Mexican pink, oversized type and fifteen rings of light you can drag. It opens with a counter from 01 to 15 and ends with a stamped dance-floor pass and confetti.',
  },
  eventTypes: ['quince'],
  pieces: ['invitation', 'site'],
  tier: 'standard',
  palettes: [
    {
      id: 'fucsia',
      name: { es: 'Fucsia', en: 'Fuchsia' },
      swatches: ['#1a0610', '#3a0b20', '#f7eddf', '#ff4a1c', '#e4007c'],
    },
    {
      id: 'ultravioleta',
      name: { es: 'Ultravioleta', en: 'Ultraviolet' },
      swatches: ['#150a2b', '#2c1560', '#f5eff9', '#ffc02e', '#8748f2'],
    },
  ],
  defaultPalette: 'fucsia',
  fonts: [
    { family: 'Gloock', role: 'display', preload: true },
    { family: 'Unbounded', role: 'mono', preload: true },
    { family: 'Instrument Serif', role: 'accent', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
  ],
  thumbnails,
};
