import type { CountdownParts } from '@/lib/datetime/zoned';

/**
 * Cuentas de `Countdown`: grupos de dígitos, la frase que se lee (sin anunciar
 * cada segundo), la línea del nivel `minimo` y la geometría de las pieles.
 */
export const COUNTDOWN_SKINS = [
  'constellation',
  'sand',
  'petals',
  'neon',
  'pages',
  'flip',
] as const;
export type CountdownSkin = (typeof COUNTDOWN_SKINS)[number];

export const COUNTDOWN_UNITS = ['days', 'hours', 'minutes', 'seconds'] as const;
export type CountdownUnit = (typeof COUNTDOWN_UNITS)[number];

/** Cómo cambia un dígito: hojas que caen (`flip`) o signos que bailan hasta asentarse (`scramble`). */
export type DigitChange = 'flip' | 'scramble';

export function isCountdownSkin(value: unknown): value is CountdownSkin {
  return typeof value === 'string' && (COUNTDOWN_SKINS as readonly string[]).includes(value);
}

/** Cambio de dígito propio de cada piel. */
export const defaultChange = (skin: CountdownSkin): DigitChange =>
  skin === 'flip' || skin === 'pages' ? 'flip' : 'scramble';

/** Pieles con un adorno dibujado (se carga aparte, bajo demanda). */
export const hasScenery = (skin: CountdownSkin) =>
  skin === 'constellation' || skin === 'sand' || skin === 'petals';

/** Rótulo de una unidad: un texto fijo o una función que elige singular o plural. */
export type UnitLabel = string | ((value: number) => string);

export interface CountdownLabels {
  days: UnitLabel;
  hours: UnitLabel;
  minutes: UnitLabel;
  seconds: UnitLabel;
  /** Lo que se dice cuando el momento llegó: "Hoy es el día". */
  done: string;
  /** Lo que se dice en el último minuto: "Menos de un minuto". */
  soon?: string;
}

export const unitLabel = (label: UnitLabel, value: number) =>
  typeof label === 'function' ? label(value) : label;

export const PLACEHOLDER = '–';

export interface CountdownGroup {
  unit: CountdownUnit;
  /** -1 mientras no se sabe la hora del invitado (servidor y primer pintado). */
  value: number;
  /** Dígitos con ceros a la izquierda (dos como mínimo). */
  digits: string;
}

/** Los grupos que se pintan. Sin datos todavía, guiones del mismo ancho. */
export function countdownGroups(
  parts: CountdownParts | null,
  units: readonly CountdownUnit[] = COUNTDOWN_UNITS,
): CountdownGroup[] {
  return units.map((unit) => {
    if (!parts) return { unit, value: -1, digits: PLACEHOLDER.repeat(2) };
    const value = Math.max(0, Math.floor(parts[unit]));
    return { unit, value, digits: String(value).padStart(2, '0') };
  });
}

export interface SpokenCountdown {
  done: boolean;
  /** Falta menos de un minuto. */
  soon: boolean;
  parts: { unit: CountdownUnit; value: number }[];
}

/**
 * Lo que se anuncia a un lector de pantalla. Cambia poco a propósito: con días
 * por delante, cada hora; el último día, cada diez minutos; la última hora,
 * cada minuto. Nunca cada segundo.
 */
export function spokenCountdown(parts: CountdownParts): SpokenCountdown {
  if (parts.done) return { done: true, soon: false, parts: [] };
  if (parts.days > 0) {
    return {
      done: false,
      soon: false,
      parts: [
        { unit: 'days', value: parts.days },
        ...(parts.hours > 0 ? [{ unit: 'hours' as const, value: parts.hours }] : []),
      ],
    };
  }
  if (parts.hours > 0) {
    const tens = Math.floor(parts.minutes / 10) * 10;
    return {
      done: false,
      soon: false,
      parts: [
        { unit: 'hours', value: parts.hours },
        ...(tens > 0 ? [{ unit: 'minutes' as const, value: tens }] : []),
      ],
    };
  }
  if (parts.minutes > 0) {
    return { done: false, soon: false, parts: [{ unit: 'minutes', value: parts.minutes }] };
  }
  return { done: false, soon: true, parts: [] };
}

const join = (items: { unit: CountdownUnit; value: number }[], labels: CountdownLabels) =>
  items.map(({ unit, value }) => `${value} ${unitLabel(labels[unit], value)}`);

/** La frase por defecto: "12 días, 4 horas". Las colecciones pueden dar la suya (`describe`). */
export function describeCountdown(spoken: SpokenCountdown, labels: CountdownLabels): string {
  if (spoken.done) return labels.done;
  if (spoken.soon) return labels.soon ?? `< 1 ${unitLabel(labels.minutes, 1)}`;
  return join(spoken.parts, labels).join(', ');
}

/**
 * La línea visible del nivel `minimo`: una frase digna, sin cajitas y sin
 * segundos ("12 días · 4 horas · 32 minutos").
 */
export function countdownLine(
  parts: CountdownParts,
  labels: CountdownLabels,
  units: readonly CountdownUnit[] = COUNTDOWN_UNITS,
): string {
  if (parts.done) return labels.done;
  const shown = units
    .filter((unit) => unit !== 'seconds')
    .map((unit) => ({ unit, value: parts[unit] }));
  // Los ceros de la izquierda sobran: "0 días" no dice nada.
  while (shown.length > 1 && shown[0]?.value === 0) shown.shift();
  if (shown.length === 0 || shown.every((item) => item.value === 0)) {
    return labels.soon ?? `< 1 ${unitLabel(labels.minutes, 1)}`;
  }
  return join(shown, labels).join(' · ');
}

/** Milisegundos que baila un dígito antes de asentarse, y cada cuánto cambia de signo. */
export const SCRAMBLE_MS = 330;
export const SCRAMBLE_STEP_MS = 45;

/** Signo que muestra un dígito en un cuadro del baile (siempre el mismo para el mismo cuadro). */
export const scrambleGlyph = (frame: number, slot: number) =>
  String(((((frame + 1) * 7 + slot * 3) % 10) + 10) % 10);

// ── Pieles ───────────────────────────────────────────────────────────────────

export interface Star {
  x: number;
  y: number;
}

const onRing = (fraction: number, radius: number, center = 100): Star => {
  const angle = fraction * Math.PI * 2 - Math.PI / 2;
  return {
    x: Math.round((center + Math.cos(angle) * radius) * 100) / 100,
    y: Math.round((center + Math.sin(angle) * radius) * 100) / 100,
  };
};

/** Las 60 estrellas del aro de la constelación (lienzo de 200 × 200). */
export const ringStars = (count = 60, radius = 94): Star[] =>
  Array.from({ length: count }, (_, index) => onRing(index / count, radius));

/**
 * Las tres estrellas que marcan horas, minutos y segundos (de dentro afuera):
 * unidas forman una constelación que cambia de figura con el tiempo.
 */
export function constellationHands(parts: CountdownParts): [Star, Star, Star] {
  return [
    onRing((parts.hours % 24) / 24, 52),
    onRing(parts.minutes / 60, 74),
    onRing(parts.seconds / 60, 94),
  ];
}

/** Arena que ya cayó en el minuto en curso (0–1). */
export const sandFallen = (seconds: number) => Math.min(1, Math.max(0, (59 - seconds) / 59));

/** Pétalos que ya se fueron en el minuto en curso (de 12): uno cada cinco segundos. */
export const fallenPetals = (seconds: number, total = 12) =>
  Math.min(total, Math.max(0, Math.floor(((59 - seconds) / 60) * total)));
