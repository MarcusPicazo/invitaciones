import { PLANS, PLAN_IDS, type CollectionTier, type PlanId } from '@/config/plans';

/**
 * Convierte los límites de `plans.ts` en filas para la tabla de precios.
 *
 * La tabla nunca escribe a mano lo que incluye un plan: todo sale de aquí, así
 * que cambiar un límite en `plans.ts` cambia la página de precios.
 */

export const FEATURE_KEYS = [
  'eventSite',
  'guests',
  'locales',
  'collections',
  'album',
  'liveScreen',
  'music',
  'branding',
] as const;

export type FeatureKey = (typeof FEATURE_KEYS)[number];

/** Valor de una celda, listo para traducir. */
export type FeatureValue =
  | { kind: 'yes' }
  | { kind: 'no' }
  | { kind: 'siteBasic' }
  | { kind: 'siteFull' }
  | { kind: 'guestsNone' }
  | { kind: 'guestsMax'; count: number }
  | { kind: 'guestsUnlimited' }
  | { kind: 'locales'; count: number }
  | { kind: 'tiers'; top: CollectionTier }
  | { kind: 'albumDays'; count: number };

const yesNo = (value: boolean): FeatureValue => ({ kind: value ? 'yes' : 'no' });

export function featureValue(plan: PlanId, feature: FeatureKey): FeatureValue {
  const limits = PLANS[plan].limits;
  switch (feature) {
    case 'eventSite':
      return { kind: limits.eventSite === 'full' ? 'siteFull' : 'siteBasic' };
    case 'guests':
      if (!limits.guestList) return { kind: 'guestsNone' };
      return limits.maxGuests === null
        ? { kind: 'guestsUnlimited' }
        : { kind: 'guestsMax', count: limits.maxGuests };
    case 'locales':
      return { kind: 'locales', count: limits.maxLocales };
    case 'collections':
      return { kind: 'tiers', top: limits.collectionTiers.at(-1) ?? 'standard' };
    case 'album':
      return limits.album && limits.albumRetentionDays !== null
        ? { kind: 'albumDays', count: limits.albumRetentionDays }
        : { kind: 'no' };
    case 'liveScreen':
      return yesNo(limits.albumLiveScreen);
    case 'music':
      return yesNo(limits.music);
    case 'branding':
      return yesNo(!limits.brandingVisible);
  }
}

/** `true` si el valor cuenta como "incluido" (para el ícono de la celda). */
export function isIncluded(value: FeatureValue): boolean {
  return value.kind !== 'no' && value.kind !== 'guestsNone';
}

/** Lo que distingue a un plan del anterior, para la tarjeta resumida. */
export function planHighlights(plan: PlanId): FeatureKey[] {
  const index = PLAN_IDS.indexOf(plan);
  const previous = index > 0 ? PLAN_IDS[index - 1] : undefined;
  if (!previous) return ['eventSite', 'collections', 'locales'];
  const changed = FEATURE_KEYS.filter(
    (feature) =>
      JSON.stringify(featureValue(plan, feature)) !==
      JSON.stringify(featureValue(previous, feature)),
  );
  return changed;
}

/** Plan que se destaca en la página de precios. */
export const POPULAR_PLAN: PlanId = 'premium';
