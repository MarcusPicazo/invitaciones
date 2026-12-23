import { describe, expect, it } from 'vitest';

import {
  adaptBaseline,
  dragTilt,
  initialPermission,
  orientationTilt,
  pointerTilt,
  tiltSettled,
} from './tilt.logic';

const viewport = { left: 0, top: 0, width: 1000, height: 500 };

describe('tilt · mouse', () => {
  it('el centro es cero y las esquinas son ±1', () => {
    expect(pointerTilt(500, 250, viewport)).toEqual({ x: 0, y: 0 });
    expect(pointerTilt(0, 0, viewport)).toEqual({ x: -1, y: -1 });
    expect(pointerTilt(1000, 500, viewport)).toEqual({ x: 1, y: 1 });
  });

  it('fuera de la caja se queda en ±1', () => {
    expect(pointerTilt(5000, -400, viewport)).toEqual({ x: 1, y: -1 });
  });

  it('una caja sin tamaño no inclina', () => {
    expect(pointerTilt(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ x: 0, y: 0 });
  });
});

describe('tilt · giroscopio', () => {
  const rest = { beta: 45, gamma: 0 };

  it('en la postura de reposo no hay inclinación', () => {
    expect(orientationTilt(rest, rest, 18)).toEqual({ x: 0, y: 0 });
  });

  it('girar a la derecha y hacia adelante inclina en positivo', () => {
    expect(orientationTilt({ beta: 54, gamma: 9 }, rest, 18)).toEqual({ x: 0.5, y: 0.5 });
  });

  it('se acota a ±1', () => {
    expect(orientationTilt({ beta: 120, gamma: -80 }, rest, 18)).toEqual({ x: -1, y: 1 });
  });

  it('con la pantalla en horizontal los ejes se intercambian', () => {
    const reading = { beta: 54, gamma: 9 };
    expect(orientationTilt(reading, rest, 18, 90)).toEqual({ x: 0.5, y: -0.5 });
    expect(orientationTilt(reading, rest, 18, 270)).toEqual({ x: -0.5, y: 0.5 });
    expect(orientationTilt(reading, rest, 18, -90)).toEqual({ x: -0.5, y: 0.5 });
    expect(orientationTilt(reading, rest, 18, 180)).toEqual({ x: -0.5, y: -0.5 });
  });

  it('la postura de reposo sigue despacio a la lectura', () => {
    const next = adaptBaseline(rest, { beta: 65, gamma: 10 }, 0.1);
    expect(next.beta).toBeCloseTo(47);
    expect(next.gamma).toBeCloseTo(1);
    expect(adaptBaseline(rest, { beta: 65, gamma: 10 }, 0)).toEqual(rest);
  });
});

describe('tilt · arrastre y permiso', () => {
  it('media caja de arrastre da la inclinación completa', () => {
    const box = { left: 0, top: 0, width: 300, height: 400 };
    expect(dragTilt(75, -100, box)).toEqual({ x: 0.5, y: -0.5 });
    expect(dragTilt(900, 900, box)).toEqual({ x: 1, y: 1 });
    expect(dragTilt(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('detecta cuándo ya no hay diferencia visible', () => {
    expect(tiltSettled({ x: 0.5, y: 0.5 }, { x: 0.5005, y: 0.5 })).toBe(true);
    expect(tiltSettled({ x: 0.5, y: 0.5 }, { x: 0.6, y: 0.5 })).toBe(false);
  });

  it('el permiso solo se pide donde el navegador lo exige', () => {
    expect(initialPermission(false, false)).toBe('unsupported');
    expect(initialPermission(true, true)).toBe('prompt');
    expect(initialPermission(true, false)).toBe('granted');
  });
});
