import { describe, expect, it } from 'vitest';

import {
  AMBIENT,
  BURST,
  burstBudget,
  countState,
  createField,
  createRandom,
  DEAD,
  DUST,
  emitBurst,
  PARTICLE_KINDS,
  pointsFromAlpha,
  pushFrom,
  resizeField,
  setShape,
  shapePointBudget,
  stepField,
  trimDust,
  type ShapeSample,
} from './particles.logic';

/** Imagen RGBA de prueba: opaca donde `inside` dice que sí. */
function alphaImage(width: number, height: number, inside: (x: number, y: number) => boolean) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (inside(x, y)) data[(y * width + x) * 4 + 3] = 255;
    }
  }
  return data;
}

const run = (field: ReturnType<typeof createField>, seconds: number, step = 1 / 60) => {
  for (let time = 0; time < seconds; time += step) stepField(field, step);
};

describe('presupuestos', () => {
  it('la figura tiene 3,000 puntos en móvil, un tercio en suave y ninguno en mínimo', () => {
    expect(shapePointBudget('cine', true)).toBe(3000);
    expect(shapePointBudget('cine', false)).toBe(6000);
    expect(shapePointBudget('suave', true)).toBe(1000);
    expect(shapePointBudget('minimo', true)).toBe(0);
  });

  it('la ráfaga usa lo que sobra del presupuesto, con un mínimo de 24', () => {
    expect(burstBudget('cine', 100, true)).toBe(96);
    expect(burstBudget('cine', 260, true)).toBe(40);
    expect(burstBudget('cine', 300, true)).toBe(24);
    expect(burstBudget('suave', 40, true)).toBe(32);
    expect(burstBudget('minimo', 0, true)).toBe(0);
  });
});

describe('createRandom', () => {
  it('repite la misma serie con la misma semilla y se queda entre 0 y 1', () => {
    const first = createRandom(7);
    const second = createRandom(7);
    for (let index = 0; index < 50; index += 1) {
      const value = first();
      expect(value).toBe(second());
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('pointsFromAlpha', () => {
  it('devuelve figura vacía si no hay píxeles opacos o el máximo es 0', () => {
    const empty = alphaImage(10, 10, () => false);
    expect(pointsFromAlpha(empty, 10, 10, 100).points).toHaveLength(0);
    const full = alphaImage(10, 10, () => true);
    expect(pointsFromAlpha(full, 10, 10, 0).points).toHaveLength(0);
  });

  it('respeta el máximo y normaliza los puntos a la caja de la figura', () => {
    // Un rectángulo de 40 × 20 dentro de una imagen de 100 × 100.
    const data = alphaImage(100, 100, (x, y) => x >= 30 && x < 70 && y >= 50 && y < 70);
    const shape = pointsFromAlpha(data, 100, 100, 120);
    expect(shape.points.length / 2).toBeLessThanOrEqual(120);
    expect(shape.points.length / 2).toBeGreaterThan(90);
    expect(shape.aspect).toBeCloseTo(2);
    for (const value of shape.points) {
      expect(value).toBeGreaterThan(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('devuelve todos los píxeles si caben en el máximo', () => {
    const data = alphaImage(20, 20, (x, y) => x < 5 && y < 4);
    expect(pointsFromAlpha(data, 20, 20, 1000).points).toHaveLength(5 * 4 * 2);
  });

  it('baraja: cualquier tramo inicial cubre toda la figura, y siempre igual', () => {
    const data = alphaImage(120, 120, () => true);
    const shape = pointsFromAlpha(data, 120, 120, 2000);
    const again = pointsFromAlpha(data, 120, 120, 2000);
    expect(Array.from(shape.points)).toEqual(Array.from(again.points));
    // Entre los primeros 200 puntos hay de las cuatro esquinas.
    const quadrants = new Set<number>();
    for (let index = 0; index < 200; index += 1) {
      const x = shape.points[index * 2] as number;
      const y = shape.points[index * 2 + 1] as number;
      quadrants.add((x > 0.5 ? 1 : 0) + (y > 0.5 ? 2 : 0));
    }
    expect(quadrants.size).toBe(4);
  });

  it('ignora los píxeles por debajo del umbral', () => {
    const data = alphaImage(10, 10, () => true).map((value, index) =>
      index % 4 === 3 ? 60 : value,
    );
    expect(pointsFromAlpha(data, 10, 10, 100).points).toHaveLength(0);
    expect(pointsFromAlpha(data, 10, 10, 100, 50).points).toHaveLength(200);
  });
});

describe('campo de partículas', () => {
  const base = { width: 300, height: 500, ambient: 60, burst: 30, dust: 200, colors: 3 };

  it('siembra solo el ambiente y reparte los colores', () => {
    const field = createField({ ...base, kind: 'petals' });
    expect(field.capacity).toBe(290);
    expect(countState(field, AMBIENT)).toBe(60);
    expect(countState(field, BURST)).toBe(0);
    expect(countState(field, DUST)).toBe(0);
    expect(new Set(field.color.slice(0, 60))).toEqual(new Set([0, 1, 2]));
  });

  it.each(PARTICLE_KINDS)('%s: avanza diez segundos sin números rotos ni fugas', (kind) => {
    const field = createField({ ...base, kind });
    run(field, 10);
    for (let index = 0; index < field.ambient; index += 1) {
      const x = field.x[index] as number;
      const y = field.y[index] as number;
      expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
      // Nadie se aleja más de un margen razonable del lienzo.
      expect(x).toBeGreaterThan(-80);
      expect(x).toBeLessThan(380);
      expect(y).toBeGreaterThan(-80);
      expect(y).toBeLessThan(580);
      expect(field.alpha[index]).toBeGreaterThan(0);
      expect(field.alpha[index]).toBeLessThanOrEqual(1);
    }
  });

  it('los pétalos caen y las burbujas suben', () => {
    const petals = createField({ ...base, kind: 'petals' });
    const bubbles = createField({ ...base, kind: 'bubbles' });
    run(petals, 1);
    run(bubbles, 1);
    const mean = (values: Float32Array, count: number) =>
      values.slice(0, count).reduce((sum, value) => sum + value, 0) / count;
    expect(mean(petals.vy, 60)).toBeGreaterThan(10);
    expect(mean(bubbles.vy, 60)).toBeLessThan(-5);
  });

  it('un paso de tiempo enorme se recorta (pestaña que vuelve de estar oculta)', () => {
    const field = createField({ ...base, kind: 'confetti' });
    stepField(field, 5);
    expect(field.time).toBeLessThanOrEqual(1 / 30 + 1e-9);
  });

  it('la ráfaga nace en el punto pedido, vive poco y muere sola', () => {
    const field = createField({ ...base, kind: 'confetti' });
    expect(emitBurst(field, 150, 250)).toBe(30);
    expect(countState(field, BURST)).toBe(30);
    expect(field.x[field.ambient]).toBe(150);
    expect(field.y[field.ambient]).toBe(250);
    run(field, 0.5);
    expect(countState(field, BURST)).toBe(30);
    run(field, 3);
    expect(countState(field, BURST)).toBe(0);
    expect(countState(field, AMBIENT)).toBe(60);
  });

  it('una segunda ráfaga recicla los lugares en vez de crecer', () => {
    const field = createField({ ...base, kind: 'petals' });
    emitBurst(field, 10, 10);
    emitBurst(field, 20, 20, 10);
    expect(countState(field, BURST)).toBe(30);
    expect(field.capacity).toBe(290);
  });

  it('el empujón de un toque aleja a las partículas cercanas', () => {
    const field = createField({ ...base, kind: 'stars' });
    field.x[0] = 110;
    field.y[0] = 100;
    field.vx[0] = 0;
    field.vy[0] = 0;
    pushFrom(field, 100, 100);
    expect(field.vx[0]).toBeGreaterThan(0);
    expect(Math.abs(field.vy[0] as number)).toBeLessThan(1e-3);
  });

  it('huyen del puntero y las estrellas vuelven a su sitio', () => {
    const field = createField({ ...base, kind: 'stars' });
    run(field, 1);
    const homeX = field.hx[0] as number;
    const homeY = field.hy[0] as number;
    const pointer = { x: homeX - 6, y: homeY, active: true };
    for (let step = 0; step < 40; step += 1) stepField(field, 1 / 60, pointer);
    expect((field.x[0] as number) - homeX).toBeGreaterThan(8);
    pointer.active = false;
    for (let step = 0; step < 600; step += 1) stepField(field, 1 / 60, pointer);
    expect(Math.hypot((field.x[0] as number) - homeX, (field.y[0] as number) - homeY)).toBeLessThan(
      6,
    );
  });

  it('formShape: usa polvo para los puntos que faltan y todos llegan a su destino', () => {
    const field = createField({ ...base, kind: 'stars' });
    const points = new Float32Array(200 * 2);
    const random = createRandom(3);
    for (let index = 0; index < points.length; index += 1) points[index] = random();
    const shape: ShapeSample = { points, aspect: 1 };
    setShape(field, shape, { fit: 0.5 });
    expect(field.forming).toBe(true);
    // 200 puntos − 60 de ambiente = 140 de polvo.
    expect(countState(field, DUST)).toBe(140);
    run(field, 6);
    let worst = 0;
    const movers = [...Array(60).keys(), ...Array.from({ length: 140 }, (_, slot) => 90 + slot)];
    for (const index of movers) {
      const distance = Math.hypot(
        (field.x[index] as number) - (field.tx[index] as number),
        (field.y[index] as number) - (field.ty[index] as number),
      );
      worst = Math.max(worst, distance);
    }
    expect(worst).toBeLessThan(3);
    // La figura cabe en la mitad del lienzo, centrada.
    for (const index of movers) {
      expect(field.tx[index]).toBeGreaterThanOrEqual(75);
      expect(field.tx[index]).toBeLessThanOrEqual(225);
    }
  });

  it('brillan más mientras viajan que al llegar', () => {
    const field = createField({ ...base, kind: 'stars' });
    const shape: ShapeSample = { points: new Float32Array([0.5, 0.5]), aspect: 1 };
    field.x[0] = 0;
    field.y[0] = 0;
    setShape(field, shape);
    let peak = 0;
    for (let step = 0; step < 120; step += 1) {
      stepField(field, 1 / 60);
      peak = Math.max(peak, field.glow[0] as number);
    }
    run(field, 6);
    expect(peak).toBeGreaterThan(0.5);
    expect(field.glow[0]).toBeLessThan(0.1);
  });

  it('con menos puntos que partículas no crea polvo', () => {
    const field = createField({ ...base, kind: 'fireflies' });
    setShape(field, { points: new Float32Array([0.2, 0.2, 0.8, 0.8]), aspect: 1 });
    expect(countState(field, DUST)).toBe(0);
    expect(field.forming).toBe(true);
  });

  it('formShape(null): el polvo se desvanece y el ambiente sigue vivo', () => {
    const field = createField({ ...base, kind: 'petals' });
    const points = new Float32Array(300 * 2).map((_, index) => (index % 17) / 17);
    setShape(field, { points, aspect: 2 });
    run(field, 2);
    expect(countState(field, DUST)).toBe(200);
    setShape(field, null);
    expect(field.forming).toBe(false);
    run(field, 2);
    expect(countState(field, DUST)).toBe(0);
    expect(countState(field, AMBIENT)).toBe(60);
    expect(countState(field, DEAD)).toBe(230);
  });

  it('trimDust: suelta parte del polvo y la figura sigue en pie', () => {
    const field = createField({ ...base, kind: 'stars' });
    const points = new Float32Array(260 * 2).map((_, index) => (index % 13) / 13);
    setShape(field, { points, aspect: 1 });
    run(field, 1);
    expect(countState(field, DUST)).toBe(200);
    trimDust(field, 80);
    expect(field.dustInUse).toBe(80);
    expect(field.forming).toBe(true);
    run(field, 1);
    expect(countState(field, DUST)).toBe(80);
    // Pedir más de lo que hay no agrega polvo.
    trimDust(field, 500);
    expect(field.dustInUse).toBe(80);
    setShape(field, null);
    run(field, 2);
    expect(countState(field, DUST)).toBe(0);
  });

  it('una figura vacía equivale a soltar', () => {
    const field = createField({ ...base, kind: 'petals' });
    setShape(field, { points: new Float32Array(0), aspect: 1 });
    expect(field.forming).toBe(false);
  });

  it('al cambiar de tamaño conserva la posición relativa y recoloca la figura', () => {
    const field = createField({ ...base, kind: 'stars' });
    setShape(field, { points: new Float32Array([0.5, 0.5]), aspect: 1 });
    const before = (field.x[5] as number) / field.width;
    resizeField(field, 600, 1000);
    expect((field.x[5] as number) / field.width).toBeCloseTo(before, 4);
    expect(field.tx[0]).toBeCloseTo(300);
    expect(field.ty[0]).toBeCloseTo(500);
  });

  it('sin partículas no falla', () => {
    const field = createField({ ...base, kind: 'petals', ambient: 0, burst: 0, dust: 0 });
    stepField(field, 1 / 60);
    expect(emitBurst(field, 1, 1)).toBe(0);
    expect(field.capacity).toBe(0);
  });
});
