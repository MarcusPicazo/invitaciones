import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Jardín Nocturno · botánica oscura para bodas.
 *
 * Metáfora: un jardín de noche. Se entra entre dos ramas, se camina entre el
 * follaje (cinco capas de profundidad que se apartan con el scroll y con la
 * inclinación del teléfono) y al fondo crece la luz cálida de la recepción.
 * Las luciérnagas huyen del dedo y vuelven.
 */
export const manifest: CollectionManifest = {
  slug: 'jardin-nocturno',
  version: '1.0.0',
  name: { es: 'Jardín Nocturno', en: 'Night Garden' },
  tagline: {
    es: 'Un jardín de noche, con luciérnagas que te siguen',
    en: 'A garden after dark, with fireflies that follow you',
  },
  description: {
    es: 'Botánica oscura para bodas de noche. El follaje se abre en cinco capas de profundidad, las luciérnagas huyen de tu dedo y vuelven, y una luz cálida crece conforme te acercas a la recepción.',
    en: 'Dark botanicals for evening weddings. Foliage parts in five layers of depth, fireflies scatter from your finger and drift back, and a warm light grows as you get closer to the reception.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site', 'album'],
  palettes: [],
  libraryPalettes: ['bosque-oro', 'vino-rosa-viejo', 'medianoche-oro', 'durazno-oliva'],
  defaultPalette: 'bosque-oro',
  tone: 'dark',
  customAccent: true,
  fontPairs: ['romantica', 'editorial'],
  defaultFontPair: 'romantica',
  intros: [{ id: 'ramas', name: { es: 'Entre dos ramas', en: 'Between two branches' } }],
  defaultIntro: 'ramas',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'story', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'schedule', fixed: false },
    { id: 'dressCode', fixed: false },
    { id: 'gallery', fixed: false },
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
      id: 'story',
      piece: 'site',
      section: 'story',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:5',
      max: 6,
      label: { es: 'Fotos de la historia', en: 'Story photos' },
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
  style: ['botanica', 'nocturna', 'romantica'],
  fonts: [
    { family: 'Cormorant Garamond', role: 'display', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
    { family: 'Bodoni Moda', role: 'display', preload: false },
    { family: 'Hanken Grotesk', role: 'text', preload: false },
  ],
  thumbnails,
};
