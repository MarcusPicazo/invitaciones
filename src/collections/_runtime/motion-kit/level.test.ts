import { describe, expect, it } from 'vitest';

import {
  isMobileViewport,
  isSlowConnection,
  maxPixelRatio,
  pixelRatioFor,
  suggestLevel,
} from './level';

describe('suggestLevel', () => {
  it('sin pistas (Safari) sugiere cine', () => {
    expect(suggestLevel({})).toBe('cine');
  });

  it('movimiento reducido manda sobre todo', () => {
    expect(suggestLevel({ prefersReducedMotion: true, deviceMemory: 8 })).toBe('minimo');
  });

  it('ahorro de datos o red lenta bajan a suave', () => {
    expect(suggestLevel({ saveData: true, deviceMemory: 8, hardwareConcurrency: 8 })).toBe('suave');
    expect(suggestLevel({ effectiveType: '3g' })).toBe('suave');
    expect(suggestLevel({ effectiveType: 'slow-2g' })).toBe('suave');
    expect(suggestLevel({ effectiveType: '4g' })).toBe('cine');
  });

  it('poca memoria o pocos núcleos bajan a suave', () => {
    expect(suggestLevel({ deviceMemory: 2, hardwareConcurrency: 8 })).toBe('suave');
    expect(suggestLevel({ deviceMemory: 8, hardwareConcurrency: 2 })).toBe('suave');
    expect(suggestLevel({ deviceMemory: 4, hardwareConcurrency: 4 })).toBe('cine');
    expect(suggestLevel({ deviceMemory: 8, hardwareConcurrency: 8 })).toBe('cine');
  });
});

describe('límites de aparato', () => {
  it('reconoce conexiones lentas', () => {
    expect(isSlowConnection('2g')).toBe(true);
    expect(isSlowConnection('slow-2g')).toBe(true);
    expect(isSlowConnection('3g')).toBe(true);
    expect(isSlowConnection('4g')).toBe(false);
    expect(isSlowConnection(undefined)).toBe(false);
  });

  it('limita devicePixelRatio a 2, 1.5 y 1', () => {
    expect(maxPixelRatio('cine')).toBe(2);
    expect(maxPixelRatio('suave')).toBe(1.5);
    expect(maxPixelRatio('minimo')).toBe(1);
    expect(pixelRatioFor('cine', 3)).toBe(2);
    expect(pixelRatioFor('suave', 3)).toBe(1.5);
    expect(pixelRatioFor('cine', 1)).toBe(1);
    expect(pixelRatioFor('cine', undefined)).toBe(1);
  });

  it('pantalla angosta o táctil cuenta como móvil', () => {
    expect(isMobileViewport(390, false)).toBe(true);
    expect(isMobileViewport(1280, true)).toBe(true);
    expect(isMobileViewport(1280, false)).toBe(false);
  });
});
