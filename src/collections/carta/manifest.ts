import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Carta: papel, tinta y lacre. La invitación es una carta doblada en tres que
 * se despliega; la página del evento, un cuaderno cuyas hojas giran. Boda.
 * Lo que la plataforma sabe de la colección sin cargar sus piezas.
 */
export const manifest: CollectionManifest = {
  slug: 'carta',
  version: '1.0.0',
  name: { es: 'Carta', en: 'Carta' },
  tagline: {
    es: 'Una carta que se despliega, sellada con lacre',
    en: 'A letter that unfolds, sealed with wax',
  },
  description: {
    es: 'Papel, tinta y lacre: la invitación llega en un sobre con su nombre, el sello se forma y la carta se abre en tres pliegues. La página del evento es un cuaderno cuyas hojas giran, con su historia en polaroids, y cada invitado confirma imprimiendo el sello.',
    en: 'Paper, ink and wax: the invitation arrives in an envelope with your guest’s name, the seal takes shape and the letter opens along its three folds. The event page is a notebook whose pages turn, with your story in polaroids, and each guest replies by pressing the seal.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site', 'album'],
  // Carta no tiene paletas propias: todas salen de la biblioteca.
  palettes: [],
  libraryPalettes: [
    'marfil-champana',
    'rubor-terracota',
    'azul-polvo-plata',
    'vino-rosa-viejo',
    'piedra-cobre',
  ],
  defaultPalette: 'marfil-champana',
  tone: 'light',
  customAccent: true,
  fontPairs: ['caligrafica', 'romantica'],
  defaultFontPair: 'caligrafica',
  intros: [{ id: 'carta', name: { es: 'La carta se despliega', en: 'The letter unfolds' } }],
  defaultIntro: 'carta',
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
        es: 'Apertura (el sobre y la carta de la colección)',
        en: 'Opening (the collection’s envelope and letter)',
      },
    },
    {
      id: 'polaroids',
      piece: 'site',
      section: 'story',
      kind: 'image',
      requirement: 'optional',
      aspect: '1:1',
      max: 4,
      label: { es: 'Polaroids de la historia', en: 'Story polaroids' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  motionToggle: true,
  style: ['clasica', 'romantica'],
  fonts: [
    { family: 'Cormorant Garamond', role: 'display', preload: false },
    { family: 'Work Sans', role: 'text', preload: false },
    { family: 'Pinyon Script', role: 'accent', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
  ],
  thumbnails,
};
