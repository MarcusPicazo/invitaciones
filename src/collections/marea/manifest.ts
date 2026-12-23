import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Marea: boda de destino en la costa. La marea baja y descubre los nombres
 * escritos en la arena; el dedo deja huellas que la ola borra; la página del
 * evento trae la sección Viaje y un "modo cine" que la recorre sola.
 * Lo que la plataforma sabe de la colección sin cargar sus piezas.
 */
export const manifest: CollectionManifest = {
  slug: 'marea',
  version: '1.0.0',
  name: { es: 'Marea', en: 'Marea' },
  tagline: {
    es: 'La marea baja y deja sus nombres escritos en la arena',
    en: 'The tide goes out and leaves your names written in the sand',
  },
  description: {
    es: 'Para bodas de destino en la costa: olas que suben y bajan, arena donde el dedo deja huellas que el mar borra y una luz dorada que cambia con la hora de la boda. Trae la sección Viaje (vuelos, traslados, clima y qué llevar) y un modo cine que recorre la página sola.',
    en: 'For destination weddings by the sea: waves that roll in and out, sand where a fingertip leaves footprints the water washes away, and golden light that shifts with the hour of your wedding. Includes a Travel section (flights, transfers, weather and what to pack) and a cinema mode that plays the page on its own.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site', 'album'],
  // Marea no tiene paletas propias: todas salen de la biblioteca.
  palettes: [],
  libraryPalettes: ['arena-coral', 'azul-polvo-plata', 'durazno-oliva', 'medianoche-oro'],
  defaultPalette: 'arena-coral',
  tone: 'light',
  customAccent: true,
  fontPairs: ['moderna', 'editorial'],
  defaultFontPair: 'moderna',
  intros: [{ id: 'marea', name: { es: 'La marea baja', en: 'The tide goes out' } }],
  defaultIntro: 'marea',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'travel', fixed: false },
    { id: 'lodging', fixed: false },
    { id: 'schedule', fixed: false },
    { id: 'story', fixed: false },
    { id: 'dressCode', fixed: false },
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
      label: { es: 'Apertura (la marea de la colección)', en: 'Opening (the collection’s tide)' },
    },
    {
      id: 'cover',
      piece: 'site',
      section: 'hero',
      kind: 'image|video',
      requirement: 'required',
      aspect: '4:5',
      maxVideoSeconds: 15,
      label: { es: 'Portada (video de 15 s o foto)', en: 'Cover (15 s video or photo)' },
    },
    {
      id: 'travel',
      piece: 'site',
      section: 'travel',
      kind: 'image',
      requirement: 'optional',
      aspect: '16:9',
      label: { es: 'Foto del lugar (panorámica)', en: 'Photo of the place (panorama)' },
    },
    {
      id: 'gallery',
      piece: 'site',
      section: 'gallery',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:5',
      max: 8,
      label: { es: 'Galería', en: 'Gallery' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['playa', 'romantica'],
  fonts: [
    { family: 'Instrument Serif', role: 'display', preload: false },
    { family: 'Instrument Sans', role: 'text', preload: false },
    { family: 'Bodoni Moda', role: 'display', preload: false },
    { family: 'Hanken Grotesk', role: 'text', preload: false },
  ],
  thumbnails,
};
