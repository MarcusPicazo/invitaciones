import {
  Bodoni_Moda,
  Cormorant_Garamond,
  Figtree,
  Hanken_Grotesk,
  Instrument_Sans,
  Instrument_Serif,
} from 'next/font/google';

/**
 * Fuentes de Velo, servidas desde nuestro dominio con `next/font`.
 *
 * Ninguna lleva precarga: declarar una familia no la descarga, el navegador
 * solo baja las del par tipográfico en uso (`[data-font-pair]` en `theme.css`).
 */
// Bodoni Moda trae el eje de tamaño óptico (`opsz`): adelgaza los trazos finos
// en los títulos enormes, que es lo que le da a Velo su aire de revista.
const editorialDisplay = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--vl-font-editorial-display',
});

const editorialText = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--vl-font-editorial-text',
});

const romanticaDisplay = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--vl-font-romantica-display',
});

const romanticaText = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--vl-font-romantica-text',
});

const modernaDisplay = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--vl-font-moderna-display',
});

const modernaText = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--vl-font-moderna-text',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = [
  editorialDisplay,
  editorialText,
  romanticaDisplay,
  romanticaText,
  modernaDisplay,
  modernaText,
]
  .map((font) => font.variable)
  .join(' ');
