import { Figtree, Newsreader } from 'next/font/google';

/**
 * Fuentes de la colección, servidas desde nuestro propio dominio con `next/font`.
 *
 * - Máximo dos familias precargadas (`preload: true`). Si el diseño necesita una
 *   tercera para detalles, declárala con `preload: false`.
 * - Cada una expone una variable CSS que se usa en `theme.css`.
 */
const display = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--ctz-font-display',
});

const text = Figtree({
  subsets: ['latin'],
  display: 'swap',
  variable: '--ctz-font-text',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = `${display.variable} ${text.variable}`;
