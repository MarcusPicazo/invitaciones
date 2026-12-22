/**
 * Fechas de eventos sin librerías.
 *
 * Un evento guarda su fecha y hora locales ("2027-04-17", "17:00") más la zona
 * horaria IANA del lugar. Con eso se calcula el instante exacto (para la cuenta
 * regresiva) y se da formato a la fecha tal como se vive en el lugar del evento,
 * sin importar dónde esté quien la mira.
 */

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})$/;

export interface LocalDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

export function parseLocalDate(date: string, time = '00:00'): LocalDateParts {
  const dateMatch = DATE_PATTERN.exec(date);
  const timeMatch = TIME_PATTERN.exec(time);
  if (!dateMatch || !timeMatch) {
    throw new RangeError(`Fecha u hora no válida: "${date}" "${time}"`);
  }
  return {
    year: Number(dateMatch[1]),
    month: Number(dateMatch[2]),
    day: Number(dateMatch[3]),
    hour: Number(timeMatch[1]),
    minute: Number(timeMatch[2]),
  };
}

/** Diferencia en milisegundos entre la hora local de `timeZone` y UTC en ese instante. */
function zoneOffsetMs(instantMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(instantMs));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return asUtc - Math.floor(instantMs / 1000) * 1000;
}

/**
 * Instante (milisegundos desde 1970, UTC) de una fecha y hora locales en una zona horaria.
 * Ejemplo: 17:00 del 17 de abril de 2027 en "America/Mexico_City".
 */
export function zonedTimeToEpochMs(date: string, time: string, timeZone: string): number {
  const { year, month, day, hour, minute } = parseLocalDate(date, time);
  const wallClock = Date.UTC(year, month - 1, day, hour, minute);
  // Dos pasadas bastan para resolver los cambios de horario de verano.
  let guess = wallClock - zoneOffsetMs(wallClock, timeZone);
  guess = wallClock - zoneOffsetMs(guess, timeZone);
  return guess;
}

/**
 * Da formato a una fecha local del evento. Se construye en UTC a propósito para
 * que el día y la hora mostrados sean los del lugar del evento.
 */
export function formatLocalDate(
  intlLocale: string,
  date: string,
  time: string | undefined,
  options: Intl.DateTimeFormatOptions,
): string {
  const { year, month, day, hour, minute } = parseLocalDate(date, time ?? '00:00');
  return new Intl.DateTimeFormat(intlLocale, { ...options, timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, day, hour, minute)),
  );
}

/** Igual que `formatLocalDate` pero devuelve las partes (día, mes, año…) por separado. */
export function localDateParts(
  intlLocale: string,
  date: string,
  time: string | undefined,
  options: Intl.DateTimeFormatOptions,
): Partial<Record<Intl.DateTimeFormatPartTypes, string>> {
  const { year, month, day, hour, minute } = parseLocalDate(date, time ?? '00:00');
  const parts = new Intl.DateTimeFormat(intlLocale, { ...options, timeZone: 'UTC' }).formatToParts(
    new Date(Date.UTC(year, month - 1, day, hour, minute)),
  );
  const result: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {};
  for (const part of parts) {
    if (part.type !== 'literal') result[part.type] = part.value;
  }
  return result;
}

export interface CountdownParts {
  /** `true` cuando el instante ya pasó. */
  done: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Tiempo que falta de `nowMs` a `targetMs`, separado en días, horas, minutos y segundos. */
export function countdownParts(targetMs: number, nowMs: number): CountdownParts {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    done: diff === 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}
