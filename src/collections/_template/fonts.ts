import { Figtree, Newsreader } from 'next/font/google';

/**
 * Fuentes de la colección, servidas desde nuestro propio dominio con `next/font`.
 *
 * - Máximo cuatro archivos de fuente por colección.
 * - Ninguna lleva precarga (`preload: false`): Next.js precarga por ruta, no por
 *   colección, y la ruta de una pieza sirve a todas las colecciones. Con precarga,
 *   cada invitado descargaba también las fuentes de las demás.
 * - Cada una expone una variable CSS que se usa en `theme.css`.
 */
const display = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-display',
});

const text = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-text',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = `${display.variable} ${text.variable}`;
