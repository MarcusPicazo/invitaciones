import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Quince Vueltas: un anillo que gira por cada vuelta al sol.
 * Colección para XV años y Sweet 16 (invitación y página del evento): con
 * `type: 'sweet16'` los anillos, el contador y los textos pasan de quince a dieciséis.
 */
export const manifest: CollectionManifest = {
  slug: 'quince-vueltas',
  version: '1.0.0',
  name: { es: 'Quince Vueltas', en: 'Quince Vueltas' },
  tagline: {
    es: 'Anillos que giran, uno por cada vuelta al sol',
    en: 'Spinning rings, one for every lap around the sun',
  },
  description: {
    es: 'Para XV años y Sweet 16. Rosa mexicano, tipografía enorme y anillos de luz que se pueden arrastrar: quince o dieciséis, uno por cada año. Abre con un contador que sube vuelta por vuelta y cierra con un pase de pista sellado y confeti.',
    en: 'For quinceañeras and Sweet 16s. Mexican pink, oversized type and rings of light you can drag: fifteen or sixteen, one for every year. It opens with a counter that climbs lap by lap and ends with a stamped dance-floor pass and confetti.',
  },
  eventTypes: ['quince', 'sweet16'],
  pieces: ['invitation', 'site'],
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
