import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Pétalos: romántica y primaveral. Los pétalos se juntan para formar el
 * monograma, una flor se abre con el scroll y, al confirmar, llueven pétalos.
 * Boda. Lo que la plataforma sabe de la colección sin cargar sus piezas.
 */
export const manifest: CollectionManifest = {
  slug: 'petalos',
  version: '1.0.0',
  name: { es: 'Pétalos', en: 'Pétalos' },
  tagline: {
    es: 'Una flor que se abre con sus nombres en el aire',
    en: 'A flower that opens with your names in the air',
  },
  description: {
    es: 'Romántica y primaveral: tonos pastel, degradados suaves y pétalos que caen y se apartan del dedo. Se juntan para formar su monograma, una flor se abre mientras bajas por la página y, al confirmar, llueven pétalos.',
    en: 'Romantic and full of spring: pastel tones, soft gradients and petals that fall and drift away from your finger. They gather into your monogram, a flower opens as guests scroll, and petals rain down when they RSVP.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site', 'album'],
  // Pétalos no tiene paletas propias: todas salen de la biblioteca.
  palettes: [],
  libraryPalettes: [
    'rubor-terracota',
    'vino-rosa-viejo',
    'lavanda-perla',
    'durazno-oliva',
    'marfil-champana',
  ],
  defaultPalette: 'rubor-terracota',
  tone: 'light',
  customAccent: true,
  fontPairs: ['romantica', 'caligrafica'],
  defaultFontPair: 'romantica',
  intros: [
    {
      id: 'monograma',
      name: { es: 'Los pétalos forman el monograma', en: 'Petals form the monogram' },
    },
  ],
  defaultIntro: 'monograma',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'story', fixed: false },
    { id: 'schedule', fixed: false },
    { id: 'dressCode', fixed: false },
    { id: 'lodging', fixed: false },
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
      label: {
        es: 'Apertura (los pétalos de la colección)',
        en: 'Opening (the collection’s petals)',
      },
    },
    {
      id: 'cover',
      piece: 'site',
      section: 'hero',
      kind: 'image',
      requirement: 'optional',
      aspect: '1:1',
      label: { es: 'Foto en el corazón de la flor', en: 'Photo at the heart of the flower' },
    },
    {
      id: 'story',
      piece: 'site',
      section: 'story',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:5',
      max: 8,
      label: {
        es: 'Fotos de la historia (y de la estela)',
        en: 'Story photos (and the photo trail)',
      },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['romantica', 'botanica'],
  fonts: [
    { family: 'Cormorant Garamond', role: 'display', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
    { family: 'Pinyon Script', role: 'accent', preload: false },
    { family: 'Work Sans', role: 'text', preload: false },
  ],
  thumbnails,
};
