import { describe, expect, it } from 'vitest';

import {
  anchorPositions,
  cruiseEase,
  cruiseSeconds,
  cutsCruise,
  isPassiveKey,
  landingAnchor,
  landingEase,
  landingSeconds,
  nextStop,
} from './anchors.logic';

describe('anchors · posiciones', () => {
  it('quedan ordenadas, sin repetir y dentro del recorrido', () => {
    expect(anchorPositions([900, 0, 900.2, 5000, -40], 3000)).toEqual([0, 900, 3000]);
  });

  it('descuenta el margen superior', () => {
    expect(anchorPositions([0, 900], 3000, 60)).toEqual([0, 840]);
  });

  it('ignora medidas inválidas', () => {
    expect(anchorPositions([Number.NaN, 400], 3000)).toEqual([400]);
  });
});

describe('anchors · aterrizaje', () => {
  const positions = [0, 1000, 2000];

  it('aterriza en el ancla más cercana', () => {
    expect(landingAnchor(positions, 880, 400)).toBe(1000);
    expect(landingAnchor(positions, 1150, 400)).toBe(1000);
  });

  it('no actúa si ya está sobre un ancla', () => {
    expect(landingAnchor(positions, 1000, 400)).toBeNull();
    expect(landingAnchor(positions, 1001, 400)).toBeNull();
  });

  it('no actúa si la más cercana queda lejos', () => {
    expect(landingAnchor(positions, 1500, 400)).toBeNull();
    expect(landingAnchor([], 100, 400)).toBeNull();
  });

  it('respeta hacia dónde iba el invitado', () => {
    // A 350 px de la anterior y 650 de la siguiente: sin sentido gana la anterior…
    expect(landingAnchor(positions, 1350, 800)).toBe(1000);
    // …pero si venía bajando, sigue hacia la siguiente.
    expect(landingAnchor(positions, 1350, 800, 1)).toBe(2000);
    // Si apenas se movió, vuelve a donde estaba.
    expect(landingAnchor(positions, 1120, 800, 1)).toBe(1000);
    // Subiendo, lo mismo en el otro sentido.
    expect(landingAnchor(positions, 1650, 800, -1)).toBe(1000);
  });

  it('dura más cuanto más lejos, entre 0.7 y 1.6 s', () => {
    expect(landingSeconds(0, 800)).toBe(0.7);
    expect(landingSeconds(200, 800)).toBe(1.15);
    expect(landingSeconds(-200, 800)).toBe(1.15);
    expect(landingSeconds(4000, 800)).toBe(1.6);
    expect(landingSeconds(300, 0)).toBe(0.7);
  });

  it('las curvas empiezan en 0, terminan en 1 y son simétricas', () => {
    for (const curve of [landingEase, cruiseEase]) {
      expect(curve(0)).toBe(0);
      expect(curve(1)).toBeCloseTo(1);
      expect(curve(0.5)).toBeCloseTo(0.5);
      expect(curve(0.25) + curve(0.75)).toBeCloseTo(1);
      expect(curve(2)).toBeCloseTo(1);
    }
  });
});

describe('anchors · modo cine', () => {
  const positions = [0, 1000, 2000];

  it('va a la siguiente ancla por delante', () => {
    expect(nextStop(positions, 0, 2600)).toBe(1000);
    expect(nextStop(positions, 998, 2600)).toBe(2000);
    expect(nextStop(positions, 400, 2600)).toBe(1000);
  });

  it('después de la última sigue hasta el final y ahí termina', () => {
    expect(nextStop(positions, 2000, 2600)).toBe(2600);
    expect(nextStop(positions, 2600, 2600)).toBeNull();
    expect(nextStop([], 0, 0)).toBeNull();
  });

  it('el tramo dura según la distancia, con tope', () => {
    expect(cruiseSeconds(1400, 140)).toBe(10);
    expect(cruiseSeconds(40, 140)).toBe(1.2);
    expect(cruiseSeconds(90000, 140)).toBe(16);
    expect(cruiseSeconds(-1400, 140)).toBe(10);
  });

  it('las teclas modificadoras solas no cortan el recorrido', () => {
    expect(isPassiveKey('Shift')).toBe(true);
    expect(isPassiveKey('Meta')).toBe(true);
    expect(isPassiveKey('ArrowDown')).toBe(false);
    expect(isPassiveKey(' ')).toBe(false);
  });
});

describe('anchors · detener el modo cine', () => {
  it('un toque, un clic, una tecla o el botón cortan el tramo en curso', () => {
    for (const type of ['touchstart', 'pointerdown', 'keydown', undefined]) {
      expect(cutsCruise(type)).toBe(true);
    }
  });

  it('la rueda no: Lenis ya sigue ese gesto', () => {
    expect(cutsCruise('wheel')).toBe(false);
  });
});
