import { describe, expect, it } from 'vitest';

import {
  currencyForCountry,
  formatPrice,
  isUpgrade,
  minimumPlanForTier,
  PLAN_IDS,
  planAllowsGuestCount,
  planAllowsLocaleCount,
  planAllowsTier,
  PLANS,
  upgradeAmount,
} from './plans';

describe('planes', () => {
  it('los precios coinciden con la tabla del negocio', () => {
    expect(PLANS.free.price).toEqual({ usd: 0, mxn: 0 });
    expect(PLANS.essential.price).toEqual({ usd: 1900, mxn: 34900 });
    expect(PLANS.premium.price).toEqual({ usd: 3900, mxn: 69900 });
    expect(PLANS.gala.price).toEqual({ usd: 7900, mxn: 139000 });
  });

  it('cada plan cuesta más que el anterior en ambas monedas', () => {
    for (let i = 1; i < PLAN_IDS.length; i++) {
      const previous = PLANS[PLAN_IDS[i - 1]!];
      const current = PLANS[PLAN_IDS[i]!];
      expect(current.price.usd).toBeGreaterThan(previous.price.usd);
      expect(current.price.mxn).toBeGreaterThan(previous.price.mxn);
    }
  });

  it('el plan gratis no tiene invitados, álbum ni segundo idioma', () => {
    expect(planAllowsGuestCount('free', 1)).toBe(false);
    expect(planAllowsGuestCount('free', 0)).toBe(true);
    expect(PLANS.free.limits.album).toBe(false);
    expect(planAllowsLocaleCount('free', 2)).toBe(false);
    expect(PLANS.free.limits.brandingVisible).toBe(true);
  });

  it('Esencial admite hasta 150 invitados', () => {
    expect(planAllowsGuestCount('essential', 150)).toBe(true);
    expect(planAllowsGuestCount('essential', 151)).toBe(false);
  });

  it('Premium y Gala no tienen límite de invitados y son bilingües', () => {
    expect(planAllowsGuestCount('premium', 5000)).toBe(true);
    expect(planAllowsGuestCount('gala', 5000)).toBe(true);
    expect(planAllowsLocaleCount('premium', 2)).toBe(true);
    expect(planAllowsLocaleCount('essential', 2)).toBe(false);
  });

  it('solo Gala quita la marca, tiene música y pantalla en vivo', () => {
    expect(PLANS.gala.limits.brandingVisible).toBe(false);
    expect(PLANS.gala.limits.music).toBe(true);
    expect(PLANS.gala.limits.albumLiveScreen).toBe(true);
    expect(PLANS.premium.limits.brandingVisible).toBe(true);
    expect(PLANS.premium.limits.albumLiveScreen).toBe(false);
  });

  it('el álbum se guarda 30 días en Premium y 12 meses en Gala', () => {
    expect(PLANS.premium.limits.albumRetentionDays).toBe(30);
    expect(PLANS.gala.limits.albumRetentionDays).toBe(365);
  });

  it('los niveles de colección se abren conforme sube el plan', () => {
    expect(planAllowsTier('essential', 'standard')).toBe(true);
    expect(planAllowsTier('essential', 'premium')).toBe(false);
    expect(planAllowsTier('premium', 'cinematic')).toBe(false);
    expect(planAllowsTier('gala', 'cinematic')).toBe(true);
    expect(minimumPlanForTier('standard')).toBe('free');
    expect(minimumPlanForTier('premium')).toBe('premium');
    expect(minimumPlanForTier('cinematic')).toBe('gala');
  });
});

describe('subir de plan', () => {
  it('cobra la diferencia', () => {
    expect(upgradeAmount('essential', 'premium', 'usd')).toBe(2000);
    expect(upgradeAmount('essential', 'gala', 'mxn')).toBe(104100);
    expect(upgradeAmount('free', 'gala', 'usd')).toBe(7900);
  });

  it('no cobra al bajar ni al quedarse igual', () => {
    expect(upgradeAmount('gala', 'premium', 'usd')).toBe(0);
    expect(upgradeAmount('premium', 'premium', 'mxn')).toBe(0);
    expect(isUpgrade('premium', 'essential')).toBe(false);
  });
});

describe('moneda y formato', () => {
  it('pesos en México y dólares en el resto', () => {
    expect(currencyForCountry('MX')).toBe('mxn');
    expect(currencyForCountry('mx')).toBe('mxn');
    expect(currencyForCountry('US')).toBe('usd');
    expect(currencyForCountry(undefined)).toBe('usd');
  });

  it('muestra precios sin decimales cuando son cerrados', () => {
    expect(formatPrice(1900, 'usd', 'en')).toBe('$19');
    expect(formatPrice(139000, 'mxn', 'es')).toBe('$1,390');
    expect(formatPrice(1950, 'usd', 'en')).toBe('$19.50');
  });
});
