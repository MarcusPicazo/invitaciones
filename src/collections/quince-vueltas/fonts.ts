import { Figtree, Gloock, Instrument_Serif, Unbounded } from 'next/font/google';

/**
 * Fuentes de Quince Vueltas, servidas desde nuestro dominio con `next/font`.
 *
 * - Gloock: el nombre en grande y los títulos.
 * - Unbounded: etiquetas en mayúsculas y números (contador, cuenta regresiva).
 * - Instrument Serif (solo cursiva): acentos.
 * - Figtree: texto corrido.
 *
 * Ninguna lleva precarga (`preload: false`): Next.js precarga por ruta, no por
 * colección, y la ruta de una pieza sirve a todas las colecciones. Con precarga,
 * cada invitado descargaba también las fuentes de las demás.
 */
const display = Gloock({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--qv-font-display',
});

const label = Unbounded({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--qv-font-label',
});

const accent = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  display: 'swap',
  preload: false,
  variable: '--qv-font-accent',
});

const text = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--qv-font-text',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = `${display.variable} ${label.variable} ${accent.variable} ${text.variable}`;
