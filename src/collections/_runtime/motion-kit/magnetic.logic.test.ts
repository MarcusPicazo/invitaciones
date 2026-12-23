import { describe, expect, it } from 'vitest';

import { damp, magneticPull, springSettled, springStep } from './magnetic.logic';

const box = { left: 100, top: 100, width: 200, height: 60 };

describe('magnetic · atracción', () => {
  it('en el centro no hay desplazamiento', () => {
    expect(magneticPull({ x: 200, y: 130 }, box, 0.4, 30)).toEqual({ x: 0, y: 0 });
  });

  it('se mueve hacia el puntero una fracción de la distancia', () => {
    expect(magneticPull({ x: 250, y: 150 }, box, 0.4, 100)).toEqual({ x: 20, y: 8 });
    expect(magneticPull({ x: 150, y: 110 }, box, 0.4, 100)).toEqual({ x: -20, y: -8 });
  });

  it('no pasa del desplazamiento máximo', () => {
    const pull = magneticPull({ x: 1200, y: 130 }, box, 1, 30);
    expect(Math.hypot(pull.x, pull.y)).toBeCloseTo(30);
    expect(pull.y).toBeCloseTo(0);
  });

  it('con fuerza cero o tope cero no se mueve', () => {
    expect(magneticPull({ x: 250, y: 150 }, box, 0, 30)).toEqual({ x: 0, y: 0 });
    expect(magneticPull({ x: 250, y: 150 }, box, 0.5, 0)).toEqual({ x: 0, y: 0 });
  });
});

describe('magnetic · resorte', () => {
  it('llega a su destino y se detiene', () => {
    let spring = { position: 0, velocity: 0 };
    for (let frame = 0; frame < 120; frame += 1) spring = springStep(spring, 20, 16.7);
    expect(spring.position).toBeCloseTo(20, 1);
    expect(springSettled(spring, 20)).toBe(true);
  });

  it('no está asentado mientras se mueve', () => {
    const spring = springStep({ position: 0, velocity: 0 }, 20, 16.7);
    expect(spring.position).toBeGreaterThan(0);
    expect(springSettled(spring, 20)).toBe(false);
  });

  it('sigue estable aunque un cuadro llegue muy tarde', () => {
    let spring = { position: 0, velocity: 0 };
    for (let frame = 0; frame < 40; frame += 1) spring = springStep(spring, 20, 900);
    expect(Number.isFinite(spring.position)).toBe(true);
    expect(Math.abs(spring.position - 20)).toBeLessThan(1);
  });

  it('sin tiempo no cambia', () => {
    expect(springStep({ position: 5, velocity: 3 }, 20, 0)).toEqual({ position: 5, velocity: 3 });
  });
});

describe('magnetic · suavizado', () => {
  it('en un cuadro de 60 fps avanza la fracción pedida', () => {
    expect(damp(0, 100, 0.2, 1000 / 60)).toBeCloseTo(20);
  });

  it('no depende de los cuadros por segundo', () => {
    const oneStep = damp(0, 100, 0.2, 1000 / 30);
    const twoSteps = damp(damp(0, 100, 0.2, 1000 / 60), 100, 0.2, 1000 / 60);
    expect(oneStep).toBeCloseTo(twoSteps);
  });

  it('con suavizado 1 llega de inmediato y sin tiempo no se mueve', () => {
    expect(damp(0, 100, 1, 16)).toBe(100);
    expect(damp(40, 100, 0.2, 0)).toBe(40);
  });
});
