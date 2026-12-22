import { intlLocales, type Locale } from '@/i18n/locales';
import { formatLocalDate, localDateParts, zonedTimeToEpochMs } from '@/lib/datetime/zoned';

import type { EventData, LocalizedText, Venue } from './schema';
import { pickText } from './text';

/**
 * Vista de los datos del evento lista para pintar en un idioma.
 *
 * Reúne lo que casi todas las piezas necesitan (textos en el idioma correcto,
 * fechas con `Intl`, sedes principales) para que cada colección no lo repita.
 */
export interface EventView {
  locale: Locale;
  /** Texto del anfitrión en el idioma actual (cae al idioma principal). Vacío si no hay. */
  text: (value: LocalizedText | undefined) => string;
  title: string;
  /** Nombres de los protagonistas, en orden. */
  names: string[];
  /** Instante exacto del evento, en milisegundos. Para la cuenta regresiva. */
  startsAtMs: number;
  /** Fecha del evento con el formato de `Intl` que se pida. */
  date: (options: Intl.DateTimeFormatOptions) => string;
  /** Partes de la fecha del evento por separado (día, mes, año, día de la semana). */
  dateParts: (
    options: Intl.DateTimeFormatOptions,
  ) => Partial<Record<Intl.DateTimeFormatPartTypes, string>>;
  /** Otra fecha (AAAA-MM-DD), por ejemplo la fecha límite para confirmar. */
  otherDate: (isoDate: string, options: Intl.DateTimeFormatOptions) => string;
  /** Hora "HH:mm" como se acostumbra en el idioma: "5:00 p.m." / "5:00 PM". */
  time: (clock: string, options?: Intl.DateTimeFormatOptions) => string;
  /** Número con el formato del idioma. */
  number: (value: number, options?: Intl.NumberFormatOptions) => string;
  /** Primera ceremonia (religiosa o civil), si existe. */
  ceremony: Venue | undefined;
  /** Primera recepción, si existe. */
  reception: Venue | undefined;
  venueById: (id: string | undefined) => Venue | undefined;
}

export function createEventView(data: EventData, locale: Locale): EventView {
  const intlLocale = intlLocales[locale];
  const text = (value: LocalizedText | undefined) => pickText(value, locale, data.primaryLocale);

  return {
    locale,
    text,
    title: text(data.title),
    names: data.protagonists.map((person) => person.name),
    startsAtMs: zonedTimeToEpochMs(data.date, data.time, data.timeZone),
    date: (options) => formatLocalDate(intlLocale, data.date, data.time, options),
    dateParts: (options) => localDateParts(intlLocale, data.date, data.time, options),
    otherDate: (isoDate, options) => formatLocalDate(intlLocale, isoDate, undefined, options),
    time: (clock, options = { hour: 'numeric', minute: '2-digit' }) =>
      formatLocalDate(intlLocale, data.date, clock, options),
    number: (value, options) => new Intl.NumberFormat(intlLocale, options).format(value),
    ceremony: data.venues.find((venue) => venue.kind === 'religious' || venue.kind === 'civil'),
    reception: data.venues.find((venue) => venue.kind === 'reception'),
    venueById: (id) => (id ? data.venues.find((venue) => venue.id === id) : undefined),
  };
}
