import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Neón Dulce · Sweet 16 y XV años modernos.
 *
 * Metáfora: un letrero de neón en una azotea de noche. Al entrar, el nombre se
 * enciende tubo por tubo, con su parpadeo. Después todo se toca: stickers que
 * se arrastran y se lanzan, un muro de fotos que se recorre y se acerca, y una
 * lámina secreta escondida para quien la busque.
 */
export const manifest: CollectionManifest = {
  slug: 'neon-dulce',
  version: '1.0.0',
  name: { es: 'Neón Dulce', en: 'Sweet Neon' },
  tagline: {
    es: 'Tu nombre en neón, stickers para lanzar y un secreto escondido',
    en: 'Your name in neon, stickers to toss and a hidden secret',
  },
  description: {
    es: 'Para Sweet 16 y XV años modernos. El nombre se enciende tubo por tubo como un letrero de neón, las marquesinas corren y los stickers se arrastran y se lanzan con el dedo. El muro de fotos se recorre y se acerca, esconde una lámina secreta, y la asistencia se confirma manteniendo presionado.',
    en: 'For modern Sweet 16s and quinceañeras. Her name lights up tube by tube like a neon sign, marquees roll by and stickers can be dragged and tossed with a finger. The photo wall pans and zooms, hides a secret card, and guests RSVP by pressing and holding.',
  },
  eventTypes: ['sweet16', 'quince'],
  pieces: ['invitation', 'site', 'album'],
  palettes: [],
  libraryPalettes: ['neon-rosa', 'menta-lila', 'sol-violeta', 'lila-plata'],
  defaultPalette: 'neon-rosa',
  tone: 'dark',
  customAccent: true,
  fontPairs: ['grotesca', 'fiesta'],
  defaultFontPair: 'grotesca',
  intros: [
    {
      id: 'tubos',
      name: { es: 'El nombre se enciende tubo por tubo', en: 'Her name lights up tube by tube' },
    },
    {
      id: 'historias',
      name: { es: 'En formato historias', en: 'As stories' },
    },
  ],
  defaultIntro: 'tubos',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'schedule', fixed: false },
    { id: 'court', fixed: false },
    { id: 'gallery', fixed: false },
    { id: 'dressCode', fixed: false },
    { id: 'music', fixed: false },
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
      id: 'cover',
      piece: 'site',
      section: 'hero',
      kind: 'image|video',
      requirement: 'optional',
      aspect: '4:5',
      maxVideoSeconds: 15,
      label: { es: 'Portada (foto o video corto)', en: 'Cover (photo or short video)' },
    },
    {
      id: 'grid',
      piece: 'site',
      section: 'gallery',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:5',
      max: 12,
      label: { es: 'Muro de fotos', en: 'Photo wall' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['neon', 'fiesta', 'nocturna'],
  fonts: [
    { family: 'Unbounded', role: 'display', preload: false },
    { family: 'Manrope', role: 'text', preload: false },
    { family: 'Gloock', role: 'display', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
  ],
  thumbnails,
};
