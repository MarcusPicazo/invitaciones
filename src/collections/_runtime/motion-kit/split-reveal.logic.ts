import type { MotionLevel } from '../../_contract/motion-level';

export type SplitUnit = 'chars' | 'words' | 'lines';

export const SCRAMBLE_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * Texto "descifrándose": lo que ya llegó a su lugar se lee tal cual y el resto
 * son caracteres al azar. Los espacios y saltos se respetan para que las líneas
 * no bailen.
 *
 * @param progress 0 = todo revuelto, 1 = el texto final.
 * @param random Fuente de azar (0..1), inyectable para pruebas.
 */
export function scrambleText(
  text: string,
  progress: number,
  random: () => number = Math.random,
  charset: string = SCRAMBLE_CHARSET,
): string {
  const chars = Array.from(text);
  if (progress >= 1 || charset.length === 0) return text;
  const settled = Math.floor(Math.max(0, progress) * chars.length);
  return chars
    .map((char, index) => {
      if (index < settled || /\s/.test(char)) return char;
      return charset[Math.floor(random() * charset.length) % charset.length] ?? char;
    })
    .join('');
}

/**
 * Unidad con la que se parte el texto en cada nivel: `suave` nunca parte por
 * letras (son demasiados elementos para un teléfono modesto).
 */
export function splitUnitFor(level: MotionLevel, unit: SplitUnit): SplitUnit {
  return level === 'suave' && unit === 'chars' ? 'words' : unit;
}

/** Escalonado por defecto, en segundos, de cada unidad. */
export function splitStagger(unit: SplitUnit): number {
  if (unit === 'chars') return 0.028;
  return unit === 'words' ? 0.06 : 0.1;
}

/**
 * Valor de `type` para GSAP SplitText. Las letras siempre van dentro de
 * palabras (para que no se corten a media palabra) y la máscara necesita líneas.
 */
export function splitTypes(unit: SplitUnit, mask: boolean): string {
  const types = new Set<string>();
  if (mask || unit === 'lines') types.add('lines');
  if (unit === 'chars' || unit === 'words') types.add('words');
  if (unit === 'chars') types.add('chars');
  return Array.from(types).join(',');
}
