/**
 * Planes y precios. Fuente única de verdad.
 *
 * Los precios se cobran por evento (no por invitado) y se guardan en la unidad
 * mínima de cada moneda (centavos). Los límites se validan siempre en el
 * servidor con las funciones de este archivo.
 */

export const PLAN_IDS = ['free', 'essential', 'premium', 'gala'] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export const CURRENCIES = ['usd', 'mxn'] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Nivel de una colección. Cada plan permite ciertos niveles. */
export const COLLECTION_TIERS = ['standard', 'premium', 'cinematic'] as const;
export type CollectionTier = (typeof COLLECTION_TIERS)[number];

export interface PlanLimits {
  /** Página del evento: `basic` muestra solo lo esencial; `full` todas las secciones. */
  eventSite: 'basic' | 'full';
  /** Lista de invitados, invitación personal por invitado y RSVP. */
  guestList: boolean;
  /** Máximo de invitados. `null` significa sin límite. */
  maxGuests: number | null;
  /** Cuántos idiomas puede tener activos el evento. */
  maxLocales: 1 | 2;
  /** Niveles de colección que el plan puede usar. */
  collectionTiers: readonly CollectionTier[];
  /** Álbum compartido. */
  album: boolean;
  /** Días que se guarda el álbum después del evento. `null` si no hay álbum. */
  albumRetentionDays: number | null;
  /** Pantalla en vivo del álbum para proyectar. */
  albumLiveScreen: boolean;
  /** Música en la invitación. */
  music: boolean;
  /** La marca de la plataforma se muestra en las piezas. */
  brandingVisible: boolean;
}

export interface PlanDefinition {
  id: PlanId;
  /** Precio por evento en centavos. */
  price: Record<Currency, number>;
  limits: PlanLimits;
}

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: 'free',
    price: { usd: 0, mxn: 0 },
    limits: {
      eventSite: 'basic',
      guestList: false,
      maxGuests: 0,
      maxLocales: 1,
      collectionTiers: ['standard'],
      album: false,
      albumRetentionDays: null,
      albumLiveScreen: false,
      music: false,
      brandingVisible: true,
    },
  },
  essential: {
    id: 'essential',
    price: { usd: 1900, mxn: 34900 },
    limits: {
      eventSite: 'full',
      guestList: true,
      maxGuests: 150,
      maxLocales: 1,
      collectionTiers: ['standard'],
      album: false,
      albumRetentionDays: null,
      albumLiveScreen: false,
      music: false,
      brandingVisible: true,
    },
  },
  premium: {
    id: 'premium',
    price: { usd: 3900, mxn: 69900 },
    limits: {
      eventSite: 'full',
      guestList: true,
      maxGuests: null,
      maxLocales: 2,
      collectionTiers: ['standard', 'premium'],
      album: true,
      albumRetentionDays: 30,
      albumLiveScreen: false,
      music: false,
      brandingVisible: true,
    },
  },
  gala: {
    id: 'gala',
    price: { usd: 7900, mxn: 139000 },
    limits: {
      eventSite: 'full',
      guestList: true,
      maxGuests: null,
      maxLocales: 2,
      collectionTiers: ['standard', 'premium', 'cinematic'],
      album: true,
      albumRetentionDays: 365,
      albumLiveScreen: true,
      music: true,
      brandingVisible: false,
    },
  },
};

/** Diseño a medida: se vende fuera de la plataforma. Precio "desde", en centavos. */
export const CUSTOM_DESIGN_FROM: Record<Currency, number> = {
  usd: 40000,
  mxn: 750000,
};

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === 'string' && (PLAN_IDS as readonly string[]).includes(value);
}

export function isCurrency(value: unknown): value is Currency {
  return typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value);
}

export function getPlan(id: PlanId): PlanDefinition {
  return PLANS[id];
}

/** Posición del plan en la escalera: 0 es gratis, 3 es Gala. */
export function planRank(id: PlanId): number {
  return PLAN_IDS.indexOf(id);
}

/** `true` si `candidate` es un plan superior a `current`. */
export function isUpgrade(current: PlanId, candidate: PlanId): boolean {
  return planRank(candidate) > planRank(current);
}

/** Plan más barato que permite usar una colección de ese nivel. */
export function minimumPlanForTier(tier: CollectionTier): PlanId {
  const found = PLAN_IDS.find((id) => PLANS[id].limits.collectionTiers.includes(tier));
  // Todos los niveles existen al menos en Gala; el `??` solo protege el tipo.
  return found ?? 'gala';
}

export function planAllowsTier(plan: PlanId, tier: CollectionTier): boolean {
  return PLANS[plan].limits.collectionTiers.includes(tier);
}

/** `true` si el plan admite esa cantidad de invitados. */
export function planAllowsGuestCount(plan: PlanId, guestCount: number): boolean {
  const { guestList, maxGuests } = PLANS[plan].limits;
  if (guestCount <= 0) return true;
  if (!guestList) return false;
  return maxGuests === null || guestCount <= maxGuests;
}

export function planAllowsLocaleCount(plan: PlanId, localeCount: number): boolean {
  return localeCount <= PLANS[plan].limits.maxLocales;
}

/**
 * Lo que se cobra al subir de plan: la diferencia entre el precio nuevo y el
 * que ya se pagó. Nunca es negativo; bajar de plan no genera cobro.
 */
export function upgradeAmount(current: PlanId, target: PlanId, currency: Currency): number {
  if (!isUpgrade(current, target)) return 0;
  return Math.max(0, PLANS[target].price[currency] - PLANS[current].price[currency]);
}

/** Moneda sugerida según el país del anfitrión: pesos en México, dólares en el resto. */
export function currencyForCountry(country: string | null | undefined): Currency {
  return country?.trim().toUpperCase() === 'MX' ? 'mxn' : 'usd';
}

/**
 * Da formato a un monto en centavos, sin decimales cuando son `.00`.
 * Ejemplos: `US$19` → "$19", `MX$1,390` → "$1,390".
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
