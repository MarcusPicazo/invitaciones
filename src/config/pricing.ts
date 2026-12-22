/**
 * Producto y precios. Fuente única de verdad.
 *
 * Hay un solo producto: se paga una vez por evento, al publicar, e incluye todo
 * (invitación personal por invitado, página del evento, lista de invitados con
 * confirmaciones y álbum compartido). Diseñar y ver la vista previa es gratis.
 *
 * - Para cambiar un precio: edita `PRICES`.
 * - Para terminar el lanzamiento: cambia `ACTIVE_PRICE` a `'regular'`.
 *
 * Los montos van en la unidad mínima de cada moneda (centavos) y el servidor
 * siempre los toma de aquí: nunca de lo que mande el navegador.
 */

export const CURRENCIES = ['usd', 'mxn'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const PRICE_IDS = ['launch', 'regular'] as const;
export type PriceId = (typeof PRICE_IDS)[number];

/** Precio por evento, en centavos. */
export const PRICES: Record<PriceId, Record<Currency, number>> = {
  launch: { usd: 5900, mxn: 79000 },
  regular: { usd: 7900, mxn: 99000 },
};

/** Precio que se cobra hoy. */
export const ACTIVE_PRICE: PriceId = 'launch';

/** Lo que incluye el producto, en el orden en que se muestra. */
export const INCLUDED_FEATURES = ['invitation', 'site', 'guests', 'album'] as const;
export type IncludedFeature = (typeof INCLUDED_FEATURES)[number];

export const PRODUCT = {
  /** Meses que se guarda el álbum después del evento. */
  albumRetentionMonths: 6,
  /** Idiomas que puede tener activos un evento. */
  maxLocales: 2,
} as const;

export function isCurrency(value: unknown): value is Currency {
  return typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value);
}

/** Monto en centavos de un precio. Por defecto, el que se cobra hoy. */
export function priceAmount(currency: Currency, priceId: PriceId = ACTIVE_PRICE): number {
  return PRICES[priceId][currency];
}

/**
 * `true` si hoy se cobra menos que el precio normal en esa moneda: entonces la
 * página de precios muestra el precio normal tachado.
 */
export function hasLaunchDiscount(currency: Currency, priceId: PriceId = ACTIVE_PRICE): boolean {
  return PRICES[priceId][currency] < PRICES.regular[currency];
}

/** Moneda sugerida según el país del anfitrión: pesos en México, dólares en el resto. */
export function currencyForCountry(country: string | null | undefined): Currency {
  return country?.trim().toUpperCase() === 'MX' ? 'mxn' : 'usd';
}

/** Moneda que se muestra primero según el idioma: dólares en inglés, pesos en español. */
export function currencyForLocale(locale: string): Currency {
  return locale === 'es' ? 'mxn' : 'usd';
}

/**
 * Fecha en que se borra el álbum: la del evento más los meses de guardado.
 * Si el mes de destino es más corto (31 de agosto + 6 meses), usa su último día.
 */
export function albumExpiresAt(
  eventDate: Date,
  months: number = PRODUCT.albumRetentionMonths,
): Date {
  const result = new Date(eventDate.getTime());
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

/**
 * Da formato a un monto en centavos, sin decimales cuando son `.00`.
 * Ejemplos: `5900` en USD → "$59"; `79000` en MXN → "$790".
 */
export function formatPrice(amountInCents: number, currency: Currency, locale: string): string {
  const amount = amountInCents / 100;
  const hasCents = amountInCents % 100 !== 0;
  return new Intl.NumberFormat(locale === 'es' ? 'es-MX' : 'en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(amount);
}
