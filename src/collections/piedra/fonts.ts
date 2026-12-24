import { Bodoni_Moda, Cinzel, Hanken_Grotesk, Jost } from 'next/font/google';

/**
 * Fuentes de Piedra, servidas desde nuestro dominio con `next/font`.
 *
 * Ninguna lleva precarga: declarar una familia no la descarga, el navegador
 * solo baja las del par tipográfico en uso (`[data-font-pair]` en `theme.css`).
 */
const romanaDisplay = Cinzel({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--pd-font-romana-display',
});

const romanaText = Jost({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--pd-font-romana-text',
});

const editorialDisplay = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--pd-font-editorial-display',
});

const editorialText = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--pd-font-editorial-text',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = [romanaDisplay, romanaText, editorialDisplay, editorialText]
  .map((font) => font.variable)
  .join(' ');
