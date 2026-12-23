import { Cormorant_Garamond, Figtree, Instrument_Sans, Instrument_Serif } from 'next/font/google';

/**
 * Fuentes de la colección, servidas desde nuestro propio dominio con `next/font`.
 *
 * - Aquí van las familias de TODOS los pares tipográficos que ofrece la
 *   colección (`fontPairs` en el manifiesto). El navegador solo descarga las
 *   del par que está en uso.
 * - Ninguna lleva precarga (`preload: false`): Next.js precarga por ruta, no por
 *   colección, y la ruta de una pieza sirve a todas las colecciones. Con precarga,
 *   cada invitado descargaba también las fuentes de las demás.
 * - Cada una expone una variable CSS; `theme.css` elige cuáles usa con
 *   `[data-font-pair='<id>']`.
 */

// Par `romantica`: Cormorant Garamond (cursiva) + Figtree.
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-cormorant',
});

const figtree = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-figtree',
});

// Par `moderna`: Instrument Serif + Instrument Sans.
const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-instrument-serif',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--tpl-font-instrument-sans',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = [cormorant, figtree, instrumentSerif, instrumentSans]
  .map((font) => font.variable)
  .join(' ');
