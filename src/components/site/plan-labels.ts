import type { getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';
import type { FeatureKey, FeatureValue } from '@/lib/pricing/plan-features';

type PricingTranslator = Awaited<ReturnType<typeof getTranslations<'Pricing'>>>;

/** Nombre traducido de una característica. */
export function featureLabel(t: PricingTranslator, feature: FeatureKey): string {
  return feature === 'branding'
    ? t('features.branding', { brand: brand.name })
    : t(`features.${feature}`);
}

/** Texto traducido del valor de una celda. */
export function featureText(t: PricingTranslator, value: FeatureValue): string {
  switch (value.kind) {
    case 'yes':
      return t('values.yes');
    case 'no':
      return t('values.no');
    case 'siteBasic':
      return t('values.siteBasic');
    case 'siteFull':
      return t('values.siteFull');
    case 'guestsNone':
      return t('values.guestsNone');
    case 'guestsMax':
      return t('values.guestsMax', { count: value.count });
    case 'guestsUnlimited':
      return t('values.guestsUnlimited');
    case 'locales':
      return t('values.locales', { count: value.count });
    case 'tiers':
      return t(`values.tiers.${value.top}`);
    case 'albumDays':
      return t('values.albumDays', { count: value.count });
  }
}

/** Una línea para la tarjeta: "Álbum compartido: Sí, 30 días". */
export function featureLine(
  t: PricingTranslator,
  feature: FeatureKey,
  value: FeatureValue,
): string {
  if (value.kind === 'yes') return featureLabel(t, feature);
  if (feature === 'guests' || feature === 'locales') return featureText(t, value);
  return `${featureLabel(t, feature)}: ${featureText(t, value).toLocaleLowerCase()}`;
}
