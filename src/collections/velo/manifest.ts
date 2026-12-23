import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Velo: editorial luminosa. Un velo de seda se levanta y descubre los nombres;
 * la foto de portada acompaña la lectura en una esquina. Boda.
 * Lo que la plataforma sabe de la colección sin cargar sus piezas.
 */
export const manifest: CollectionManifest = {
  slug: 'velo',
  version: '1.0.0',
  name: { es: 'Velo', en: 'Velo' },
  tagline: {
    es: 'Un velo de seda que se levanta sobre sus nombres',
    en: 'A silk veil that lifts over your names',
  },
  description: {
    es: 'Editorial y luminosa: fondo marfil, serif enorme y mucho aire. El velo se levanta, la historia se cuenta en cuadros con profundidad y su foto o video de portada acompaña la lectura en una esquina.',
    en: 'Editorial and full of light: ivory background, oversized serif and plenty of air. The veil lifts, your story unfolds in layered frames, and your cover photo or video follows along in a corner as guests read.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site', 'album'],
  // Velo no tiene paletas propias: todas salen de la biblioteca.
  palettes: [],
  libraryPalettes: ['marfil-champana', 'salvia', 'rubor-terracota', 'lavanda-perla', 'esmoquin'],
  defaultPalette: 'marfil-champana',
  tone: 'light',
  customAccent: true,
  fontPairs: ['editorial', 'romantica', 'moderna'],
  defaultFontPair: 'editorial',
  intros: [{ id: 'velo', name: { es: 'El velo se levanta', en: 'The veil lifts' } }],
  defaultIntro: 'velo',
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
      label: { es: 'Apertura (el velo de la colección)', en: 'Opening (the collection’s veil)' },
    },
    {
      id: 'cover',
      piece: 'site',
      section: 'hero',
      kind: 'image|video',
      requirement: 'required',
      aspect: '4:5',
      maxVideoSeconds: 15,
      label: { es: 'Portada (foto o video)', en: 'Cover (photo or video)' },
    },
    {
      id: 'story',
      piece: 'site',
      section: 'story',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:5',
      max: 6,
      label: { es: 'Cuadros de la historia', en: 'Story frames' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['editorial', 'romantica'],
  fonts: [
    { family: 'Bodoni Moda', role: 'display', preload: false },
    { family: 'Hanken Grotesk', role: 'text', preload: false },
    { family: 'Cormorant Garamond', role: 'display', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
    { family: 'Instrument Serif', role: 'display', preload: false },
    { family: 'Instrument Sans', role: 'text', preload: false },
  ],
  thumbnails,
};
