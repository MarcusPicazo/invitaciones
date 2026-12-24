import {
  AA_LARGE,
  AA_TEXT,
  contrastRatio,
  ensureContrast,
  getLibraryPalette,
  hexToRgb,
  isHex,
  readableOn,
} from '@/collections/_contract/palettes';

/**
 * Acento vivo del sitio: el color de la colección en foco, ya con su guarda de
 * contraste. Puro y ligero (solo depende de `palettes.ts`): lo usan el servidor
 * para calcular el acento de cada colección y el navegador para aplicarlo.
 *
 * Reglas (sección 1.1 de `docs/ETAPA-2-5-SITIO.md`):
 * - `accent` es para **fondos y líneas**. Si el color de firma es tan oscuro que
 *   no se distingue sobre la tinta (un vino), se usa el color de apoyo.
 * - `text` es para **texto**: el acento si alcanza AA sobre la tinta; si no, marfil.
 * - `on` es el texto que se escribe **encima** del acento (botones): tinta o marfil
 *   (negro o blanco si ninguno de los dos alcanza AA).
 * - `veil` es el acento al 12 %, para el resplandor detrás del teléfono.
 */

/** Los mismos valores que `--tinta`, `--marfil` y `--oro` de `src/styles/site.css`. */
export const SITE_INK = '#0F0E0D';
export const SITE_IVORY = '#F2ECE2';
export const SITE_GOLD = '#D4AF6A';

const VEIL_ALPHA = 0.12;

export interface LiveAccent {
  accent: string;
  text: string;
  on: string;
  veil: string;
}

/** Resuelve un color de firma (y su color de apoyo, si lo hay) con la guarda de contraste. */
export function resolveLiveAccent(color: string, support?: string): LiveAccent {
  const candidates = [color, support].filter(isHex);
  const visible = candidates.find((candidate) => contrastRatio(candidate, SITE_INK) >= AA_LARGE);
  const accent = (
    visible ?? ensureContrast(candidates[0] ?? SITE_GOLD, SITE_INK, AA_LARGE)
  ).toUpperCase();
  const [r, g, b] = hexToRgb(accent);
  return {
    accent,
    text: contrastRatio(accent, SITE_INK) >= AA_TEXT ? accent : SITE_IVORY,
    on: readableOn(accent, { ink: SITE_INK, base: SITE_IVORY }),
    veil: `rgb(${r} ${g} ${b} / ${VEIL_ALPHA})`,
  };
}

/** El acento de marca (oro): lo que vale el acento vivo cuando no hay colección en foco. */
export const BRAND_ACCENT: LiveAccent = resolveLiveAccent(SITE_GOLD);

/** Lo que acepta `setLiveAccent`: un acento ya resuelto, un hex o el id de una paleta de la biblioteca. */
export type LiveAccentSource = LiveAccent | string;

export function toLiveAccent(source: LiveAccentSource | null | undefined): LiveAccent {
  if (!source) return BRAND_ACCENT;
  if (typeof source !== 'string') return source;
  if (isHex(source)) return resolveLiveAccent(source);
  const palette = getLibraryPalette(source);
  return palette ? resolveLiveAccent(palette.accent, palette.accent2) : BRAND_ACCENT;
}
