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

  // Paletas: ids de la biblioteca (`_contract/palettes.ts`). La colección no
  // escribe colores: `theme.css` se pinta con las variables `--p-*` que le
  // llegan. "Mi color" funciona solo, sobre cualquiera de estas.
  palettes: ['marfil-champana', 'salvia', 'medianoche-oro'],
  defaultPalette: 'marfil-champana',

  // Pares tipográficos (`_contract/fontPairs.ts`), de uno a tres. Cada familia
  // de cada par va en `fonts.ts` y en la lista `fonts` de abajo.
  fontPairs: ['romantica', 'moderna'],
  defaultFontPair: 'romantica',
  fonts: [
    { family: 'Cormorant Garamond', role: 'display', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
    { family: 'Instrument Serif', role: 'display', preload: false },
    { family: 'Instrument Sans', role: 'text', preload: false },
  ],

  // Variantes de apertura de la invitación. Al menos una.
  intros: [{ id: 'letras', name: { es: 'Letra por letra', en: 'Letter by letter' } }],
  defaultIntro: 'letras',

  // Secciones que la página del evento sabe pintar, en su orden por defecto.
  // `fixed: true`: no se puede ocultar desde el Estudio.
  sections: [
    { id: 'countdown', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'schedule', fixed: false },
    { id: 'dressCode', fixed: false },
    { id: 'gifts', fixed: false },
    { id: 'notes', fixed: false },
  ],
  // `true` si tu página pinta las secciones en el orden de `appearance.sections`.
  sectionOrder: false,

  // Dónde puede ir una foto o un video del cliente. `none`: solo arte de la colección.
  mediaSlots: [
    {
      id: 'opening',
      piece: 'invitation',
      section: 'opening',
      kind: 'none',
      label: { es: 'Apertura de la invitación', en: 'Invitation opening' },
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
  style: ['clasica'],
  thumbnails,
};
