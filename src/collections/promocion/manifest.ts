import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Promoción · graduación.
 *
 * Metáfora: el día en que el nombre estrena título. Tipografía gigante sobre
 * fondo oscuro (los colores de la escuela mandan), una cuenta de años que llega
 * al de la graduación y un birrete que se lanza con el dedo. Fondo oscuro: es
 * el que mejor sostiene letras enormes en oro, crema o el color de la escuela.
 */
export const manifest: CollectionManifest = {
  slug: 'promocion',
  version: '1.0.0',
  name: { es: 'Promoción', en: 'Class Of' },
  tagline: {
    es: 'Lanza el birrete con el dedo',
    en: 'Toss the cap with your finger',
  },
  description: {
    es: 'Para graduaciones. El nombre estrena título en letras gigantes, los años de la carrera pasan hasta el de la graduación y el birrete se lanza con el dedo entre confeti. Línea de tiempo de la carrera, voces de la familia con su texto y confirmación manteniendo presionado. Con los colores de la escuela.',
    en: 'For graduations. The name gets its new title in giant type, the school years roll up to graduation year and the cap is tossed with a finger in a burst of confetti. A timeline of the school years, family voices with their words, and a press-and-hold RSVP. In your school colors.',
  },
  eventTypes: ['graduation'],
  pieces: ['invitation', 'site', 'album'],
  palettes: [],
  libraryPalettes: ['marino-oro', 'vino-crema', 'grafito-blanco'],
  defaultPalette: 'marino-oro',
  tone: 'dark',
  customAccent: true,
  fontPairs: ['grotesca', 'moderna'],
  defaultFontPair: 'grotesca',
  intros: [
    {
      id: 'cuenta',
      name: { es: 'Cuenta de años y birrete al vuelo', en: 'Year count and flying cap' },
    },
    {
      id: 'historias',
      name: { es: 'Historias: tarjetas con un toque', en: 'Stories: tap-through cards' },
    },
  ],
  defaultIntro: 'cuenta',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'story', fixed: false },
    { id: 'voices', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'schedule', fixed: false },
    { id: 'dressCode', fixed: false },
    { id: 'gifts', fixed: false },
    { id: 'lodging', fixed: false },
    { id: 'notes', fixed: false },
    { id: 'closing', fixed: false },
  ],
  sectionsReorderable: true,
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
      id: 'portrait',
      piece: 'site',
      section: 'hero',
      kind: 'image',
      requirement: 'required',
      aspect: '4:5',
      label: { es: 'Retrato de quien se gradúa', en: 'Portrait of the graduate' },
    },
    {
      id: 'timeline',
      piece: 'site',
      section: 'story',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:3',
      max: 12,
      label: {
        es: 'Línea de tiempo (una foto por etapa)',
        en: 'Timeline (one photo per stage)',
      },
    },
    {
      id: 'voices',
      piece: 'site',
      section: 'voices',
      kind: 'audio',
      requirement: 'optional',
      max: 12,
      label: {
        es: 'Voces (un audio corto por mensaje)',
        en: 'Voices (one short audio per message)',
      },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['graduacion', 'editorial', 'fiesta'],
  fonts: [
    { family: 'Unbounded', role: 'display', preload: false },
    { family: 'Manrope', role: 'text', preload: false },
    { family: 'Instrument Serif', role: 'display', preload: false },
    { family: 'Instrument Sans', role: 'text', preload: false },
  ],
  thumbnails,
};
