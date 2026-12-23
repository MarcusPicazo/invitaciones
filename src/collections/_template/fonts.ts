import { Cormorant_Garamond, Figtree, Instrument_Sans, Instrument_Serif } from 'next/font/google';

/**
 * Fuentes de la colección, servidas desde nuestro propio dominio con `next/font`.
 *
 * - Máximo cuatro archivos de fuente por colección.
 * - Ninguna lleva precarga (`preload: false`): Next.js precarga por ruta, no por
 *   colección, y la ruta de una pieza sirve a todas las colecciones. Con precarga,
 *   cada invitado descargaba también las fuentes de las demás.
 * - Cada una expone una variable CSS que se usa en `theme.css`.
 */
const romanticaDisplay = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-romantica-display',
});

const romanticaText = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-romantica-text',
});

const modernaDisplay = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-moderna-display',
});

const modernaText = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-moderna-text',
});

/**
 * Clases que definen las variables de fuente. Van en el elemento raíz de cada
 * pieza. Declarar una familia no la descarga: el navegador solo baja las del par
 * tipográfico que el evento usa (`[data-font-pair]` en `theme.css`).
 */
export const fontClassName = [romanticaDisplay, romanticaText, modernaDisplay, modernaText]
  .map((font) => font.variable)
  .join(' ');
