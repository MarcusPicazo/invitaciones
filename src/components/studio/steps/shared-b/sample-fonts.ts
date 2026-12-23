import {
  Bodoni_Moda,
  Cinzel,
  Cormorant_Garamond,
  Figtree,
  Gloock,
  Hanken_Grotesk,
  Instrument_Sans,
  Instrument_Serif,
  Jost,
  Manrope,
  Pinyon_Script,
  Unbounded,
  Work_Sans,
} from 'next/font/google';

/**
 * Familias de los pares tipográficos (`_contract/fontPairs.ts`), para pintar las
 * muestras del paso "Tipografía" con la letra de verdad sin tocar las colecciones.
 *
 * Ninguna lleva precarga: declarar una familia no la descarga. El navegador solo
 * baja las de los pares que la colección ofrece, cuando su muestra se pinta.
 * Al sumar un par nuevo en `fontPairs.ts`, agrega aquí sus familias (una prueba
 * avisa si falta alguna).
 */
const bodoniModa = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--sample-bodoni-moda',
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--sample-hanken-grotesk',
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--sample-cormorant-garamond',
});

const figtree = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--sample-figtree',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--sample-instrument-serif',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--sample-instrument-sans',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--sample-cinzel',
});

const jost = Jost({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--sample-jost',
});

const pinyonScript = Pinyon_Script({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--sample-pinyon-script',
});

const workSans = Work_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--sample-work-sans',
});

const unbounded = Unbounded({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--sample-unbounded',
});

const manrope = Manrope({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--sample-manrope',
});

const gloock = Gloock({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--sample-gloock',
});

/** Variable CSS de cada familia, por su nombre en `fontPairs.ts`. */
const VARIABLES: Record<string, { variable: string; name: string }> = {
  'Bodoni Moda': { variable: bodoniModa.variable, name: '--sample-bodoni-moda' },
  'Hanken Grotesk': { variable: hankenGrotesk.variable, name: '--sample-hanken-grotesk' },
  'Cormorant Garamond': {
    variable: cormorantGaramond.variable,
    name: '--sample-cormorant-garamond',
  },
  Figtree: { variable: figtree.variable, name: '--sample-figtree' },
  'Instrument Serif': { variable: instrumentSerif.variable, name: '--sample-instrument-serif' },
  'Instrument Sans': { variable: instrumentSans.variable, name: '--sample-instrument-sans' },
  Cinzel: { variable: cinzel.variable, name: '--sample-cinzel' },
  Jost: { variable: jost.variable, name: '--sample-jost' },
  'Pinyon Script': { variable: pinyonScript.variable, name: '--sample-pinyon-script' },
  'Work Sans': { variable: workSans.variable, name: '--sample-work-sans' },
  Unbounded: { variable: unbounded.variable, name: '--sample-unbounded' },
  Manrope: { variable: manrope.variable, name: '--sample-manrope' },
  Gloock: { variable: gloock.variable, name: '--sample-gloock' },
};

/** Familias con muestra disponible. */
export const sampleFamilies = Object.keys(VARIABLES);

/** Clases que definen las variables de las familias pedidas. Van en el contenedor de las muestras. */
export function sampleFontClassName(families: readonly string[]): string {
  return families
    .map((family) => VARIABLES[family]?.variable)
    .filter(Boolean)
    .join(' ');
}

/**
 * Valor de `font-family` para pintar una muestra con esa familia. Si la familia
 * no tiene muestra, cae a una genérica: la tarjeta sigue diciendo su nombre.
 */
export function sampleFontFamily(family: string, generic: 'serif' | 'sans-serif'): string {
  const entry = VARIABLES[family];
  return entry ? `var(${entry.name}), ${generic}` : generic;
}
