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
  palettes: [
    {
      id: 'atardecer',
      name: { es: 'Atardecer', en: 'Sunset' },
      swatches: ['#0A1210', '#1D362C', '#E7EEE8', '#FFC4B0', '#FF5A36'],
    },
  ],
  // Paletas de la biblioteca: el sol toma el color de firma y la bruma el tono claro.
  libraryPalettes: ['medianoche-oro', 'bosque-oro', 'vino-rosa-viejo', 'salvia', 'marfil-champana'],
  defaultPalette: 'atardecer',
  tone: 'dark',
  customAccent: true,
  fontPairs: ['editorial'],
  defaultFontPair: 'editorial',
  intros: [{ id: 'amanecer', name: { es: 'Amanecer', en: 'Sunrise' } }],
  defaultIntro: 'amanecer',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'story', fixed: false },
    { id: 'schedule', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'dressCode', fixed: false },
    { id: 'lodging', fixed: false },
    { id: 'gifts', fixed: false },
    { id: 'notes', fixed: false },
    { id: 'closing', fixed: false },
  ],
  // El diseño encadena sus secciones (colores y transiciones): el orden es fijo.
  sectionsReorderable: false,
  // Casi puro arte: ninguna pieza necesita fotos del anfitrión.
  mediaSlots: [
    {
      id: 'opening',
      piece: 'invitation',
      section: 'opening',
      kind: 'none',
      requirement: 'none',
      label: { es: 'Apertura (arte de la colección)', en: 'Opening (collection artwork)' },
    },
    {
      id: 'hero',
      piece: 'site',
      section: 'hero',
      kind: 'none',
      requirement: 'none',
      label: { es: 'Portada (arte de la colección)', en: 'Cover (collection artwork)' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'minimo'],
  // Su diseño no se toca en esta etapa: no muestra el interruptor de animaciones.
  motionToggle: false,
  style: ['editorial', 'nocturna'],
  fonts: [
    { family: 'Bodoni Moda', role: 'display', preload: true },
    { family: 'Hanken Grotesk', role: 'text', preload: true },
    { family: 'DM Mono', role: 'mono', preload: false },
  ],
  thumbnails,
};
