import { describe, expect, it } from 'vitest';

import { PLAN_IDS } from '@/config/plans';

import { FEATURE_KEYS, featureValue, isIncluded, planHighlights } from './plan-features';

describe('featureValue', () => {
  it('refleja los límites de plans.ts', () => {
    expect(featureValue('free', 'eventSite')).toEqual({ kind: 'siteBasic' });
    expect(featureValue('free', 'guests')).toEqual({ kind: 'guestsNone' });
    expect(featureValue('essential', 'guests')).toEqual({ kind: 'guestsMax', count: 150 });
    expect(featureValue('premium', 'guests')).toEqual({ kind: 'guestsUnlimited' });
    expect(featureValue('premium', 'album')).toEqual({ kind: 'albumDays', count: 30 });
    expect(featureValue('gala', 'album')).toEqual({ kind: 'albumDays', count: 365 });
    expect(featureValue('gala', 'collections')).toEqual({ kind: 'tiers', top: 'cinematic' });
    expect(featureValue('premium', 'branding')).toEqual({ kind: 'no' });
    expect(featureValue('gala', 'branding')).toEqual({ kind: 'yes' });
  });

  it('da un valor para cada plan y característica', () => {
    for (const plan of PLAN_IDS) {
      for (const feature of FEATURE_KEYS) {
        expect(featureValue(plan, feature).kind).toBeTruthy();
      }
    }
  });
});

describe('isIncluded', () => {
  it('distingue lo incluido de lo que no', () => {
    expect(isIncluded({ kind: 'no' })).toBe(false);
    expect(isIncluded({ kind: 'guestsNone' })).toBe(false);
    expect(isIncluded({ kind: 'siteBasic' })).toBe(true);
    expect(isIncluded({ kind: 'albumDays', count: 30 })).toBe(true);
  });
});

describe('planHighlights', () => {
  it('destaca lo que cambia contra el plan anterior', () => {
    expect(planHighlights('essential')).toContain('guests');
    expect(planHighlights('premium')).toEqual(expect.arrayContaining(['guests', 'album']));
    expect(planHighlights('gala')).toEqual(expect.arrayContaining(['music', 'branding']));
  });

  it('nunca queda vacío', () => {
    for (const plan of PLAN_IDS) {
      expect(planHighlights(plan).length).toBeGreaterThan(0);
    }
  });
});
