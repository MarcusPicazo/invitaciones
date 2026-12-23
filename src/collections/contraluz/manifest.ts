import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Contraluz: un sol que recorta el texto a contraluz. Boda.
 * Lo que la plataforma sabe de la colección sin cargar sus piezas.
 */
export const manifest: CollectionManifest = {
  slug: 'contraluz',
  version: '1.0.0',
  name: { es: 'Contraluz', en: 'Contraluz' },
  tagline: {
    es: 'Un sol que recorta sus nombres a contraluz',
    en: 'A sun that cuts your names out against the light',
  },
  description: {
    es: 'Amanecer de apertura, un sol que sigue al dedo y tipografía editorial. Para bodas al atardecer, frente al agua o en la montaña.',
    en: 'A sunrise opening, a sun that follows your finger and editorial type. For weddings at sunset, by the water or in the mountains.',
  },
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site'],
  palettes: [
    // La original, con sus colores en `theme.css`.
    {
      id: 'atardecer',
      name: { es: 'Atardecer', en: 'Sunset' },
      swatches: ['#0A1210', '#1D362C', '#E7EEE8', '#FFC4B0', '#FF5A36'],
    },
    // De la biblioteca: el sol toma `accent` y la bruma `base` (ver el bloque
    // `[data-palette-mode='tokens']` al final de `theme.css`).
    'medianoche-oro',
    'bosque-oro',
    'vino-rosa-viejo',
    'salvia',
    'marfil-champana',
  ],
  defaultPalette: 'atardecer',
  fontPairs: ['editorial'],
  defaultFontPair: 'editorial',
  intros: [{ id: 'amanecer', name: { es: 'Amanecer', en: 'Sunrise' } }],
  defaultIntro: 'amanecer',
  // Secciones de la página del evento, en el orden en que se pintan. Los
  // lugares no tienen interruptor: se pintan cuando hay al menos una sede.
  sections: [
    { id: 'story', fixed: false },
    { id: 'schedule', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'dressCode', fixed: false },
    { id: 'lodging', fixed: false },
    { id: 'gifts', fixed: false },
    { id: 'notes', fixed: false },
    { id: 'closing', fixed: false },
  ],
  sectionOrder: false,
  // Contraluz es casi puro arte: la única foto del cliente va en la historia.
  mediaSlots: [
    {
      id: 'opening',
      piece: 'invitation',
      section: 'opening',
      kind: 'none',
      label: { es: 'Apertura de la invitación', en: 'Invitation opening' },
    },
    {
      id: 'hero',
      piece: 'site',
      section: 'hero',
      kind: 'none',
      label: { es: 'Portada de la página del evento', en: 'Event page cover' },
    },
    {
      id: 'story',
      piece: 'site',
      section: 'story',
      kind: 'image',
      requirement: 'optional',
      aspect: '8:5',
      max: 12,
      // La pieza lee `sections.story.milestones[].photo`: `applyAppearance`
      // reparte ahí las fotos de este espacio.
      fills: 'storyMilestones',
      label: { es: 'Fotos de su historia', en: 'Photos of your story' },
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  style: ['editorial', 'nocturna'],
  fonts: [
    { family: 'Bodoni Moda', role: 'display', preload: true },
    { family: 'Hanken Grotesk', role: 'text', preload: true },
    { family: 'DM Mono', role: 'mono', preload: false },
  ],
  thumbnails,
};
