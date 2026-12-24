import { describe, expect, it } from 'vitest';

import {
  autoLaunch,
  clampLaunch,
  classYearOf,
  dragCap,
  flipScale,
  launch,
  releaseVelocity,
  restCap,
  startYearOf,
  stepCap,
  yearAt,
  type CapEvent,
  type Stage,
} from './toss.logic';

const stage: Stage = { width: 390, height: 780, restX: 195, restY: 640 };

/** Deja volar el birrete hasta que aterriza y cuenta lo que pasó. */
function fly(cap: ReturnType<typeof restCap>) {
  const events: CapEvent[] = [];
  let top = cap.y;
  let frames = 0;
  while (cap.phase !== 'rest' && frames < 2000) {
    const event = stepCap(cap, 1 / 60, stage);
    if (event) events.push(event);
    top = Math.min(top, cap.y);
    expect(cap.x).toBeGreaterThanOrEqual(0);
    expect(cap.x).toBeLessThanOrEqual(stage.width);
    frames += 1;
  }
  return { events, top, frames };
}

describe('lanzar el birrete', () => {
  it('con un impulso hacia arriba sube, avisa en lo más alto una vez y vuelve a su lugar', () => {
    const cap = restCap(stage);
    launch(cap, { vx: 120, vy: -1500 }, stage);
    expect(cap.phase).toBe('air');
    const { events, top, frames } = fly(cap);
    expect(events).toEqual(['apex', 'land']);
    expect(top).toBeLessThan(stage.restY - stage.height * 0.3);
    expect(top).toBeGreaterThan(0);
    expect(frames).toBeLessThan(60 * 4);
    expect(cap).toEqual(restCap(stage));
  });

  it('aunque el dedo empuje hacia abajo o no se mueva, el lanzamiento se ve', () => {
    for (const velocity of [
      { vx: 0, vy: 900 },
      { vx: 0, vy: 0 },
    ]) {
      const cap = restCap(stage);
      launch(cap, velocity, stage);
      expect(fly(cap).top).toBeLessThan(stage.restY - stage.height * 0.3);
    }
  });

  it('un impulso exagerado no saca el birrete de la pantalla', () => {
    const cap = restCap(stage);
    launch(cap, { vx: 9000, vy: -20000 }, stage);
    const { top, events } = fly(cap);
    expect(top).toBeGreaterThan(0);
    expect(events.at(-1)).toBe('land');
    expect(Math.abs(clampLaunch({ vx: 9000, vy: 0 }, cap, stage).vx)).toBeLessThanOrEqual(
      stage.width * 1.1,
    );
  });

  it('el lanzamiento de un toque siempre sube alto y cae', () => {
    for (const seed of [0, 0.25, 0.5, 0.99]) {
      const cap = restCap(stage);
      launch(
        cap,
        autoLaunch(stage, () => seed),
        stage,
      );
      const { top, events } = fly(cap);
      expect(top).toBeLessThan(stage.height * 0.4);
      expect(events).toEqual(['apex', 'land']);
    }
  });

  it('mide el impulso con las últimas muestras del dedo', () => {
    expect(releaseVelocity([])).toEqual({ vx: 0, vy: 0 });
    expect(releaseVelocity([{ x: 0, y: 0, t: 0 }])).toEqual({ vx: 0, vy: 0 });
    const velocity = releaseVelocity([
      { x: 0, y: 500, t: 0 },
      { x: 0, y: 400, t: 900 },
      { x: 10, y: 300, t: 950 },
      { x: 20, y: 200, t: 1000 },
    ]);
    // Solo cuentan los últimos 110 ms: 200 px hacia arriba en 0.1 s.
    expect(velocity.vy).toBeCloseTo(-2000);
    expect(velocity.vx).toBeCloseTo(200);
  });

  it('al arrastrar sigue al dedo sin salirse del escenario', () => {
    const cap = restCap(stage);
    dragCap(cap, -50, 9999, stage);
    expect(cap.phase).toBe('held');
    expect(cap.x).toBeGreaterThan(0);
    expect(cap.y).toBeLessThan(stage.height);
  });

  it('la voltereta nunca deja el birrete invisible de canto', () => {
    for (let flip = 0; flip < 7; flip += 0.1) {
      expect(Math.abs(flipScale(flip))).toBeGreaterThanOrEqual(0.28);
    }
    expect(flipScale(0)).toBe(1);
  });
});

describe('la cuenta de años', () => {
  it('toma la generación del anfitrión o el año de la fecha', () => {
    expect(classYearOf({ date: '2027-05-22' })).toBe(2027);
    expect(classYearOf({ date: '2027-05-22', graduation: { classYear: 2026 } })).toBe(2026);
  });

  it('empieza cuatro años antes si no se dijo, y nunca recorre más de doce', () => {
    expect(startYearOf({ date: '2027-05-22' })).toBe(2023);
    expect(startYearOf({ date: '2027-05-22', graduation: { startYear: 2021 } })).toBe(2021);
    expect(startYearOf({ date: '2027-05-22', graduation: { startYear: 1990 } })).toBe(2015);
    expect(startYearOf({ date: '2027-05-22', graduation: { startYear: 2030 } })).toBe(2023);
  });

  it('va del primer año al de la graduación sin retroceder y se detiene al final', () => {
    expect(yearAt(0, 2023, 2027)).toBe(2023);
    expect(yearAt(0.72, 2023, 2027)).toBe(2027);
    expect(yearAt(1, 2023, 2027)).toBe(2027);
    let previous = 2023;
    const seen = new Set<number>();
    for (let progress = 0; progress <= 1; progress += 0.01) {
      const year = yearAt(progress, 2023, 2027);
      expect(year).toBeGreaterThanOrEqual(previous);
      previous = year;
      seen.add(year);
    }
    expect([...seen]).toEqual([2023, 2024, 2025, 2026, 2027]);
  });
});
