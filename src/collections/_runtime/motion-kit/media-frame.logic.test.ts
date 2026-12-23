import { describe, expect, it } from 'vitest';

import { focalToObjectPosition, posterOnly } from './media-frame.logic';

describe('MediaFrame', () => {
  it('convierte el punto focal en object-position', () => {
    expect(focalToObjectPosition({ x: 0.5, y: 0.2 })).toBe('50% 20%');
    expect(focalToObjectPosition({ x: 0, y: 1 })).toBe('0% 100%');
    expect(focalToObjectPosition({ x: 0.333, y: 0.6667 })).toBe('33.3% 66.7%');
  });

  it('sin punto focal o con valores raros usa el centro o el borde', () => {
    expect(focalToObjectPosition(undefined)).toBe('50% 50%');
    expect(focalToObjectPosition(null)).toBe('50% 50%');
    expect(focalToObjectPosition({ x: Number.NaN, y: 0.3 })).toBe('50% 30%');
    expect(focalToObjectPosition({ x: -2, y: 7 })).toBe('0% 100%');
  });

  it('solo poster con ahorro de datos, red lenta, modo ligero o mínimo', () => {
    expect(posterOnly({ level: 'cine' })).toBe(false);
    expect(posterOnly({ level: 'suave', effectiveType: '4g' })).toBe(false);
    expect(posterOnly({ level: 'cine', saveData: true })).toBe(true);
    expect(posterOnly({ level: 'cine', effectiveType: '2g' })).toBe(true);
    expect(posterOnly({ level: 'cine', effectiveType: '3g' })).toBe(true);
    expect(posterOnly({ level: 'cine', lite: true })).toBe(true);
    expect(posterOnly({ level: 'minimo' })).toBe(true);
  });
});
