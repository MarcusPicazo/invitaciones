import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Piedra: boda arquitectónica (catedral, hacienda, museo). La luz entra por un
 * arco y recorta los nombres; el monograma es un bajorrelieve cuya luz sigue al
 * puntero o al teléfono; en la página del evento la cámara avanza por tres
 * arcos hasta el altar. Numerales romanos como anclas y un "modo cine".
 * Lo que la plataforma sabe de la colección sin cargar sus piezas.
 */
export const manifest: CollectionManifest = {
  slug: 'piedra',
  version: '1.0.0',
  name: { es: 'Piedra', en: 'Piedra' },
  tagline: {
    es: 'La luz entra por un arco y recorta sus nombres',
    en: 'Light pours through an arch and carves out your names',
  },
  description: {
    es: 'Para bodas en catedral, hacienda o museo: arcos de cantera con luz que cae en diagonal, tipografía romana en mayúsculas y un monograma en bajorrelieve que cambia con la luz. En la página, la cámara avanza por tres arcos hasta el altar; las secciones se numeran I · II · III y un modo cine la recorre sola.',
    en: 'For weddings in a cathedral, a hacienda or a museum: stone arches with slanting light, Roman capitals and a bas-relief monogram that shifts with the light. On the event page the camera walks through three arches to the altar; sections are numbered I · II · III and a cinema mode plays the page on its own.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site', 'album'],
  // Piedra no tiene paletas propias: todas salen de la biblioteca.
  palettes: [],
  libraryPalettes: ['piedra-cobre', 'esmoquin', 'medianoche-oro', 'arena-coral'],
  defaultPalette: 'piedra-cobre',
  tone: 'light',
  customAccent: true,
  fontPairs: ['romana', 'editorial'],
  defaultFontPair: 'romana',
  intros: [{ id: 'arco', name: { es: 'La luz entra por el arco', en: 'Light through the arch' } }],
  defaultIntro: 'arco',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'schedule', fixed: false },
    { id: 'story', fixed: false },
    { id: 'dressCode', fixed: false },
    { id: 'lodging', fixed: false },
    { id: 'gallery', fixed: false },
    { id: 'gifts', fixed: false },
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
      label: { es: 'Apertura (el arco de la colección)', en: 'Opening (the collection’s arch)' },
    },
    {
      id: 'cover',
      piece: 'site',
      section: 'hero',
      kind: 'image|video',
      requirement: 'optional',
      aspect: '3:4',
      maxVideoSeconds: 15,
      label: { es: 'El lugar (foto o video de 15 s)', en: 'The venue (photo or 15 s video)' },
    },
    {
      id: 'gallery',
      piece: 'site',
      section: 'gallery',
      kind: 'image',
      requirement: 'optional',
      aspect: '3:4',
      max: 8,
      label: { es: 'Galería', en: 'Gallery' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['arquitectonica', 'clasica'],
  fonts: [
    { family: 'Cinzel', role: 'display', preload: false },
    { family: 'Jost', role: 'text', preload: false },
    { family: 'Bodoni Moda', role: 'display', preload: false },
    { family: 'Hanken Grotesk', role: 'text', preload: false },
  ],
  thumbnails,
};
