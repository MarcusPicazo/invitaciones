import { describe, expect, it } from 'vitest';

import {
  ACTIVE_PRICE,
  albumExpiresAt,
  CURRENCIES,
  currencyForCountry,
  currencyForLocale,
  formatPrice,
  hasLaunchDiscount,
  INCLUDED_FEATURES,
  isCurrency,
  PRICE_IDS,
  priceAmount,
  PRICES,
  PRODUCT,
} from './pricing';

describe('precios', () => {
  it('tiene el precio de lanzamiento y el normal que pidió Marcus', () => {
    expect(PRICES.launch).toEqual({ usd: 5900, mxn: 79000 });
    expect(PRICES.regular).toEqual({ usd: 7900, mxn: 99000 });
  });

  it('define cada precio en todas las monedas, en centavos enteros y positivos', () => {
    for (const priceId of PRICE_IDS) {
      for (const currency of CURRENCIES) {
        const amount = PRICES[priceId][currency];
        expect(Number.isInteger(amount), `${priceId} ${currency}`).toBe(true);
        expect(amount, `${priceId} ${currency}`).toBeGreaterThan(0);
      }
    }
  });

  it('nunca cobra más que el precio normal', () => {
    for (const currency of CURRENCIES) {
      expect(priceAmount(currency)).toBeLessThanOrEqual(PRICES.regular[currency]);
    }
  });

  it('cobra el precio vigente y permite pedir otro', () => {
    expect(priceAmount('usd')).toBe(PRICES[ACTIVE_PRICE].usd);
    expect(priceAmount('mxn', 'regular')).toBe(99000);
    expect(priceAmount('usd', 'launch')).toBe(5900);
  });

  it('avisa del descuento solo cuando el precio vigente es menor que el normal', () => {
    expect(hasLaunchDiscount('usd', 'launch')).toBe(true);
    expect(hasLaunchDiscount('mxn', 'launch')).toBe(true);
    expect(hasLaunchDiscount('usd', 'regular')).toBe(false);
  });
});

describe('producto', () => {
  it('incluye las cuatro cosas del producto único', () => {
    expect(INCLUDED_FEATURES).toEqual(['invitation', 'site', 'guests', 'album']);
  });

  it('guarda el álbum seis meses', () => {
    expect(PRODUCT.albumRetentionMonths).toBe(6);
    expect(albumExpiresAt(new Date('2027-04-17T00:00:00Z')).toISOString()).toBe(
      '2027-10-17T00:00:00.000Z',
    );
  });

  it('ajusta la fecha del álbum cuando el mes de destino es más corto', () => {
    expect(albumExpiresAt(new Date('2027-08-31T00:00:00Z')).toISOString()).toBe(
      '2028-02-29T00:00:00.000Z',
    );
    expect(albumExpiresAt(new Date('2026-08-31T00:00:00Z')).toISOString()).toBe(
      '2027-02-28T00:00:00.000Z',
    );
  });

  it('no cambia la fecha que recibe', () => {
    const date = new Date('2027-04-17T00:00:00Z');
    albumExpiresAt(date);
    expect(date.toISOString()).toBe('2027-04-17T00:00:00.000Z');
  });
});

describe('monedas', () => {
  it('reconoce solo las monedas que se cobran', () => {
    expect(isCurrency('usd')).toBe(true);
    expect(isCurrency('mxn')).toBe(true);
    expect(isCurrency('eur')).toBe(false);
    expect(isCurrency(undefined)).toBe(false);
  });

  it('sugiere pesos en México y dólares en el resto', () => {
    expect(currencyForCountry('MX')).toBe('mxn');
    expect(currencyForCountry(' mx ')).toBe('mxn');
    expect(currencyForCountry('US')).toBe('usd');
    expect(currencyForCountry(null)).toBe('usd');
  });

  it('muestra primero dólares en inglés y pesos en español', () => {
    expect(currencyForLocale('en')).toBe('usd');
    expect(currencyForLocale('es')).toBe('mxn');
  });

  it('da formato sin decimales cuando son .00', () => {
    expect(formatPrice(5900, 'usd', 'en')).toBe('$59');
    expect(formatPrice(79000, 'mxn', 'es')).toBe('$790');
    expect(formatPrice(99000, 'mxn', 'en')).toBe('$990');
    expect(formatPrice(5950, 'usd', 'en')).toBe('$59.50');
  });
});
