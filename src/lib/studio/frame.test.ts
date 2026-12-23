import { describe, expect, it } from 'vitest';

import { DESKTOP, PHONE, PHONE_BEZEL, previewFrame } from './frame';

describe('previewFrame', () => {
  it('en pantalla ancha, el teléfono mide 390 px y se encoge hasta caber con su borde', () => {
    const roomy = previewFrame({
      available: { width: 900, height: 1000 },
      device: 'mobile',
      wide: true,
    });
    expect(roomy).toMatchObject({ ...PHONE, scale: 1, bezel: PHONE_BEZEL, kind: 'phone' });

    const tight = previewFrame({
      available: { width: 900, height: 680 },
      device: 'mobile',
      wide: true,
    });
    expect(tight.width).toBe(390);
    expect(tight.scale).toBeLessThan(1);
    expect((PHONE.height + PHONE_BEZEL * 2) * tight.scale).toBeLessThanOrEqual(680 - 48 + 0.001);
  });

  it('en el celular la pieza va a sangre y conserva su altura completa aunque la hoja la tape', () => {
    const peek = previewFrame({
      available: { width: 390, height: 620 },
      device: 'mobile',
      wide: false,
    });
    expect(peek).toMatchObject({ width: 390, height: 620, scale: 1, bezel: 0, kind: 'bleed' });

    const half = previewFrame({
      available: { width: 390, height: 300 },
      device: 'mobile',
      wide: false,
      hiddenHeight: 320,
    });
    expect(half.height).toBe(620);
    expect(half.scale).toBeCloseTo(300 / 620);
  });

  it('la vista de escritorio mide 1280 px de ancho y se escala para caber', () => {
    const wide = previewFrame({
      available: { width: 900, height: 700 },
      device: 'desktop',
      wide: true,
    });
    expect(wide.width).toBe(DESKTOP.width);
    expect(wide.height).toBeGreaterThanOrEqual(DESKTOP.minHeight);
    expect(wide.height).toBeLessThanOrEqual(DESKTOP.maxHeight);
    expect(wide.width * wide.scale).toBeLessThanOrEqual(900);
    expect(wide.height * wide.scale).toBeLessThanOrEqual(700);

    const phone = previewFrame({
      available: { width: 390, height: 400 },
      device: 'desktop',
      wide: false,
    });
    expect(phone.width * phone.scale).toBeLessThanOrEqual(390);
  });

  it('no se rompe sin espacio', () => {
    const none = previewFrame({ available: { width: 0, height: 0 }, device: 'mobile', wide: true });
    expect(none.scale).toBeGreaterThan(0);
    expect(Number.isFinite(none.scale)).toBe(true);
  });
});
