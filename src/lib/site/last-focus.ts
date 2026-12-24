/**
 * Última colección que estuvo en foco en el sitio (reel, hero, catálogo). El
 * cierre la usa para su sorpresa: pétalos si fue una boda, confeti si fue una
 * fiesta. Vive en memoria: dura lo que la visita.
 *
 * ```ts
 * setLastFocus({ kind: 'petals', colors: ['#D96F4E', '#F2ECE2'] }); // quien enfoca una colección
 * const { kind, colors } = getLastFocus();                          // el cierre
 * ```
 */
export type FocusParticles = 'petals' | 'confetti';

export interface LastFocus {
  kind: FocusParticles;
  /** Colores de las partículas (hex). */
  colors: readonly string[];
}

/** Sin ninguna colección en foco: confeti con el oro y el marfil de la marca. */
export const DEFAULT_FOCUS: LastFocus = { kind: 'confetti', colors: ['#D4AF6A', '#F2ECE2'] };

let last: LastFocus = DEFAULT_FOCUS;

export function setLastFocus(focus: LastFocus): void {
  last = focus.colors.length > 0 ? focus : { ...focus, colors: DEFAULT_FOCUS.colors };
}

export function getLastFocus(): LastFocus {
  return last;
}

/** Pétalos para las bodas; confeti para XV, Sweet 16 y graduaciones. */
export function particlesForEvent(eventType: string | undefined): FocusParticles {
  return eventType === 'wedding' ? 'petals' : 'confetti';
}
