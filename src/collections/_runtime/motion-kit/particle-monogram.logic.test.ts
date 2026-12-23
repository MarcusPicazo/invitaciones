import { describe, expect, it } from 'vitest';

import {
  createSwarm,
  fitBox,
  MONOGRAM_LIMIT_MOBILE,
  monogramBudget,
  sampleTargets,
  speedAlpha,
  stepSwarm,
} from './particle-monogram.logic';
import { seededRandom } from './particles.logic';

/** Imagen RGBA con un rectángulo opaco. */
function image(width: number, height: number, box: [number, number, number, number]) {
  const data = new Uint8ClampedArray(width * height * 4);
  const [x0, y0, x1, y1] = box;
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) data[(y * width + x) * 4 + 3] = 255;
  }
  return data;
}

describe('monograma de partículas', () => {
  it('presupuesto: 3 000 en móvil, menos en suave, nada en mínimo', () => {
    expect(monogramBudget('cine', true)).toBe(MONOGRAM_LIMIT_MOBILE);
    expect(monogramBudget('cine', true)).toBe(3000);
    expect(monogramBudget('cine', false)).toBe(6000);
    expect(monogramBudget('suave', true)).toBe(1200);
    expect(monogramBudget('minimo', false)).toBe(0);
  });

  it('toma puntos solo de los píxeles opacos', () => {
    const targets = sampleTargets(image(20, 20, [5, 5, 15, 15]), 20, 20, 1000);
    expect(targets.length / 2).toBe(100);
    for (let index = 0; index < targets.length; index += 2) {
      expect(targets[index]).toBeGreaterThanOrEqual(5);
      expect(targets[index]).toBeLessThan(15);
      expect(targets[index + 1]).toBeGreaterThanOrEqual(5);
      expect(targets[index + 1]).toBeLessThan(15);
    }
  });

  it('nunca rebasa el máximo de puntos', () => {
    const data = image(300, 300, [0, 0, 300, 300]);
    for (const max of [50, 777, 3000]) {
      const count = sampleTargets(data, 300, 300, max).length / 2;
      expect(count).toBeLessThanOrEqual(max);
      expect(count).toBeGreaterThan(max / 4);
    }
  });

  it('imagen vacía o sin presupuesto: sin puntos', () => {
    expect(sampleTargets(new Uint8ClampedArray(400), 10, 10, 100)).toHaveLength(0);
    expect(sampleTargets(image(10, 10, [0, 0, 10, 10]), 10, 10, 0)).toHaveLength(0);
  });

  it('las partículas llegan a su destino y se quedan quietas', () => {
    const targets = Float32Array.from([50, 50, 150, 80, 20, 180]);
    const swarm = createSwarm(targets, { width: 200, height: 200 }, seededRandom(11));
    let fastest = Infinity;
    for (let frame = 0; frame < 600; frame += 1) {
      fastest = stepSwarm(swarm, 16, { formed: true });
    }
    expect(fastest).toBeLessThan(0.5);
    targets.forEach((value, index) => expect(swarm.position[index]).toBeCloseTo(value, 0));
  });

  it('al dispersarse vuelven a su punto de reposo', () => {
    const targets = Float32Array.from([50, 50, 150, 80]);
    const swarm = createSwarm(targets, { width: 200, height: 200 }, seededRandom(12));
    for (let frame = 0; frame < 300; frame += 1) stepSwarm(swarm, 16, { formed: true });
    for (let frame = 0; frame < 600; frame += 1) stepSwarm(swarm, 16, { formed: false });
    swarm.scatter.forEach((value, index) => expect(swarm.position[index]).toBeCloseTo(value, 0));
  });

  it('el dedo aparta a las partículas cercanas', () => {
    const swarm = createSwarm(
      Float32Array.from([100, 100]),
      { width: 200, height: 200 },
      () => 0.5,
    );
    swarm.position.set([100, 100]);
    stepSwarm(swarm, 16, { formed: true, pointer: { x: 90, y: 100 } });
    expect(swarm.velocity[0]).toBeGreaterThan(0);
  });

  it('las rápidas brillan más', () => {
    expect(speedAlpha(0)).toBeCloseTo(0.55);
    expect(speedAlpha(100)).toBeGreaterThan(speedAlpha(10));
    expect(speedAlpha(10_000)).toBe(1);
  });

  it('encaja una caja dentro de otra, centrada', () => {
    const fit = fitBox({ width: 100, height: 50 }, { width: 400, height: 400 }, 0);
    expect(fit.scale).toBe(4);
    expect(fit.x).toBe(0);
    expect(fit.y).toBe(100);
    expect(fitBox({ width: 0, height: 0 }, { width: 10, height: 10 }).scale).toBe(1);
  });
});
