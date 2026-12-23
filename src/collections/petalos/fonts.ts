import { Cormorant_Garamond, Figtree, Pinyon_Script, Work_Sans } from 'next/font/google';

/**
 * Fuentes de Pétalos, servidas desde nuestro dominio con `next/font`.
 *
 * Ninguna lleva precarga: declarar una familia no la descarga, el navegador
 * solo baja las del par tipográfico en uso (`[data-font-pair]` en `theme.css`).
 */
// La serif de los títulos y de los textos destacados, en los dos pares.
const display = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--pt-font-serif',
});

// La caligráfica: solo para los nombres, y solo en el par `caligrafica`.
const script = Pinyon_Script({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--pt-font-script',
});

const caligraficaText = Work_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--pt-font-caligrafica-text',
});

const romanticaText = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--pt-font-romantica-text',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = [display, script, caligraficaText, romanticaText]
  .map((font) => font.variable)
  .join(' ');
