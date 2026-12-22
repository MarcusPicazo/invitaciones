import type { EventData } from '../_contract/schema';
import type { MessageVars, Translator } from '../_contract/text';

/**
 * Lo que se festeja. La colección cuenta vueltas al sol: quince en unos XV años
 * y dieciséis en un Sweet 16. De aquí salen la cuenta de anillos y los textos
 * fijos que nombran la edad (`occasion.quince.*` y `occasion.sweet16.*` en
 * `messages/*.json`, con las mismas claves).
 */
export type Occasion = 'quince' | 'sweet16';

export function occasionOf(data: Pick<EventData, 'type'>): Occasion {
  return data.type === 'sweet16' ? 'sweet16' : 'quince';
}

/** Vueltas al sol de la festejada: una por anillo. */
export function lapsOf(occasion: Occasion): number {
  return occasion === 'sweet16' ? 16 : 15;
}

/**
 * Una variante por festejo de un valor que depende de la cuenta de vueltas (las
 * opciones de los anillos). Se arma una sola vez, fuera de los componentes, para
 * que cada variante conserve su identidad entre renders.
 */
export function perOccasion<T>(build: (laps: number) => T): Record<Occasion, T> {
  return { quince: build(lapsOf('quince')), sweet16: build(lapsOf('sweet16')) };
}

export interface OccasionText {
  (key: string, vars?: MessageVars): string;
  plural: (key: string, count: number, vars?: MessageVars) => string;
}

/** Textos de la colección que cambian con la edad que se festeja. */
export function occasionText(t: Translator, occasion: Occasion): OccasionText {
  const text = (key: string, vars?: MessageVars) => t(`occasion.${occasion}.${key}`, vars);
  return Object.assign(text, {
    plural: (key: string, count: number, vars?: MessageVars) =>
      t.plural(`occasion.${occasion}.${key}`, count, vars),
  });
}
