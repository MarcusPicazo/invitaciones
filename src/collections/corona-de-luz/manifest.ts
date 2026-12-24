import type { CollectionManifest } from '../_contract/types';

import { thumbnails } from './preview';

/**
 * Corona de Luz · XV años clásico y elegante (también Sweet 16).
 *
 * Metáfora: una corona hecha de líneas de luz. Al entrar, los destellos se
 * juntan, la arman y la corona desciende hasta el nombre de la festejada.
 * Después gira con el teléfono (o con el cursor, o al tocarla). Fondo oscuro:
 * es de noche en el salón y la luz es la que dibuja.
 */
export const manifest: CollectionManifest = {
  slug: 'corona-de-luz',
  version: '1.0.0',
  name: { es: 'Corona de Luz', en: 'Crown of Light' },
  tagline: {
    es: 'Una corona de luz que gira con tu teléfono',
    en: 'A crown of light that turns with your phone',
  },
  description: {
    es: 'Para XV años y Sweet 16 clásicos y elegantes. Los destellos se juntan para armar una corona de luz que desciende hasta su nombre y gira cuando mueves el teléfono. Corte de honor en tarjetas de colección, padrinos en tarjetas que se voltean y un brillo que barre la pantalla entre secciones.',
    en: 'For classic, elegant quinceañeras and Sweet 16s. Sparkles gather into a crown of light that comes down to her name and turns as you move your phone. The court of honor on collectible cards, godparents on cards that flip, and a sweep of light between sections.',
  },
  eventTypes: ['quince', 'sweet16'],
  pieces: ['invitation', 'site', 'album'],
  palettes: [],
  libraryPalettes: ['oro-rosa-perla', 'lila-plata', 'rojo-oro', 'azul-rey-plata', 'esmeralda-oro'],
  defaultPalette: 'oro-rosa-perla',
  tone: 'dark',
  customAccent: true,
  fontPairs: ['romantica', 'fiesta'],
  defaultFontPair: 'romantica',
  intros: [
    {
      id: 'destellos',
      name: { es: 'Los destellos arman la corona', en: 'Sparkles build the crown' },
    },
    {
      id: 'cupula',
      name: { es: 'Cúpula de vidrio que se rompe', en: 'A glass dome that shatters' },
    },
  ],
  defaultIntro: 'destellos',
  sections: [
    { id: 'hero', fixed: true },
    { id: 'countdown', fixed: false },
    { id: 'court', fixed: false },
    { id: 'godparents', fixed: false },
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
      id: 'portrait',
      piece: 'site',
      section: 'hero',
      kind: 'image',
      requirement: 'required',
      aspect: '4:5',
      label: { es: 'Retrato de la festejada', en: 'Portrait of the birthday girl' },
    },
    {
      id: 'court',
      piece: 'site',
      section: 'court',
      kind: 'image',
      requirement: 'optional',
      aspect: '4:5',
      max: 24,
      label: {
        es: 'Corte de honor (una foto por chambelán o dama)',
        en: 'Court of honor (one photo per escort or dama)',
      },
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
  style: ['clasica', 'romantica', 'nocturna'],
  fonts: [
    { family: 'Cormorant Garamond', role: 'display', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
    { family: 'Gloock', role: 'display', preload: false },
  ],
  thumbnails,
};
