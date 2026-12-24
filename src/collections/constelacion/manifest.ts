import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Constelación · noche estrellada para bodas.
 *
 * Metáfora: un atlas del cielo. Los nombres de la pareja son una constelación,
 * cada invitado que confirma enciende una estrella y, al bajar por la página,
 * la cámara desciende del cielo al lugar de la boda. El cielo gira al inclinar
 * el teléfono.
 */
export const manifest: CollectionManifest = {
  slug: 'constelacion',
  version: '1.0.0',
  name: { es: 'Constelación', en: 'Constellation' },
  tagline: {
    es: 'Sus nombres escritos en las estrellas, y un cielo que gira contigo',
    en: 'Your names written in the stars, and a sky that turns with you',
  },
  description: {
    es: 'Noche estrellada para bodas. El polvo de estrellas forma sus nombres y los une como una constelación, el cielo gira al inclinar el teléfono, cada invitado que confirma enciende su estrella y la página baja del cielo hasta el lugar de la boda.',
    en: 'A starry night for weddings. Stardust gathers into your names and joins them as a constellation, the sky turns when you tilt your phone, every guest who says yes lights a star, and the page comes down from the sky to the venue.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site', 'album'],
  palettes: [],
  libraryPalettes: ['medianoche-oro', 'azul-polvo-plata', 'lavanda-perla', 'esmoquin'],
  defaultPalette: 'medianoche-oro',
  tone: 'dark',
  customAccent: true,
  fontPairs: ['editorial', 'moderna'],
  defaultFontPair: 'editorial',
  intros: [{ id: 'polvo', name: { es: 'Polvo de estrellas', en: 'Stardust' } }],
  defaultIntro: 'polvo',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'story', fixed: false },
    { id: 'venues', fixed: true },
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
      id: 'album',
      piece: 'album',
      section: 'cover',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:5',
      max: 18,
      label: { es: 'Esfera de fotos del álbum', en: 'Album photo sphere' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['nocturna', 'editorial'],
  fonts: [
    { family: 'Bodoni Moda', role: 'display', preload: false },
    { family: 'Hanken Grotesk', role: 'text', preload: false },
    { family: 'Instrument Serif', role: 'display', preload: false },
    { family: 'Instrument Sans', role: 'text', preload: false },
  ],
  thumbnails,
};
