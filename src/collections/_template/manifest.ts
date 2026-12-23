import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Manifiesto: lo que la plataforma sabe de la colección sin cargar sus piezas.
 * Cambia cada valor. `slug` debe ser igual al nombre de la carpeta.
 */
export const manifest: CollectionManifest = {
  slug: 'plantilla',
  version: '1.0.0',
  name: { es: 'Plantilla', en: 'Template' },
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
  // Paletas de la biblioteca (`_contract/palettes.ts`): llegan como variables
  // `--pal-*` y `theme.css` las reparte en las variables de la colección.
  libraryPalettes: ['medianoche-oro', 'bosque-oro', 'marfil-champana'],
  defaultPalette: 'noche',
  // Fondo principal: decide contra qué se revisa el contraste de "Mi color".
  tone: 'dark',
  customAccent: true,
  // Dos o tres pares de `_contract/fontPairs.ts`; sus familias van en `fonts`.
  fontPairs: ['romantica', 'moderna'],
  defaultFontPair: 'romantica',
  intros: [{ id: 'letras', name: { es: 'Letra por letra', en: 'Letter by letter' } }],
  defaultIntro: 'letras',
  // Secciones de la página del evento, en su orden por defecto.
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'closing', fixed: false },
  ],
  sectionsReorderable: true,
  // Dónde puede ir una foto o un video del anfitrión.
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
      id: 'cover',
      piece: 'site',
      section: 'hero',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:5',
      label: { es: 'Foto de portada', en: 'Cover photo' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['clasica'],
  fonts: [
    { family: 'Cormorant Garamond', role: 'display', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
    { family: 'Instrument Serif', role: 'display', preload: false },
    { family: 'Instrument Sans', role: 'text', preload: false },
  ],
  thumbnails,
};
