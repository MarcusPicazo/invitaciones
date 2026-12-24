import { Figtree, Gloock, Manrope, Unbounded } from 'next/font/google';

/**
 * Fuentes de Neón Dulce. Dos pares: `grotesca` (Unbounded + Manrope) y `fiesta`
 * (Gloock + Figtree). Ninguna lleva precarga: el navegador solo baja las del
 * par en uso.
 */
const grotescaDisplay = Unbounded({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--nd-font-grotesca',
});

const grotescaText = Manrope({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--nd-font-manrope',
});

const fiestaDisplay = Gloock({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--nd-font-fiesta',
});

const fiestaText = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--nd-font-figtree',
});

export const fontClassName = [grotescaDisplay, grotescaText, fiestaDisplay, fiestaText]
  .map((font) => font.variable)
  .join(' ');
