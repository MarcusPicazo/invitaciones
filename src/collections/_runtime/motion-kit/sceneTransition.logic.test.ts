import { describe, expect, it } from 'vitest';

import {
  blackoutDark,
  BLACKOUT_SWAP,
  brushFront,
  clipByHalfPlane,
  clockClip,
  diagonalBand,
  FX_COUNT,
  isTransitionPreset,
  leafPoints,
  noise,
  pageTurn,
  playSeconds,
  reflectPoint,
  rosettePoints,
  rotatePoints,
  slabDrops,
  tickRingSvg,
  transitionFrame,
  transitionOverlap,
  transitionState,
  transitionTravel,
  TRANSITION_PRESETS,
} from './sceneTransition.logic';

const size = { width: 390, height: 844 };

describe('sceneTransition · catálogo', () => {
  it('trae las doce transiciones del encargo', () => {
    expect(TRANSITION_PRESETS).toEqual([
      'brush',
      'leaf',
      'pageTurn',
      'wave',
      'iris',
      'petals',
      'stoneCurtain',
      'glowSweep',
      'blackout',
      'diagonalWipe',
      'sunset',
      'spin15',
    ]);
    expect(isTransitionPreset('wave')).toBe(true);
    expect(isTransitionPreset('fade')).toBe(false);
  });
});

describe('sceneTransition · tramo', () => {
  it('`play` necesita menos scroll que `scrub`, y todo va acotado', () => {
    expect(transitionTravel(undefined, 'scrub')).toBe(0.9);
    expect(transitionTravel(undefined, 'play')).toBe(0.45);
    expect(transitionTravel(0, 'scrub')).toBe(0.2);
    expect(transitionTravel(9, 'scrub')).toBe(3);
  });

  it('se monta una pantalla sobre el capítulo anterior, o todo el tramo con `hold`', () => {
    expect(transitionOverlap(undefined, 0.9)).toBe(1);
    expect(transitionOverlap(0.4, 0.9)).toBe(0.4);
    expect(transitionOverlap(5, 0.9)).toBe(1.9);
    expect(transitionOverlap(undefined, 0.9, true)).toBe(1.9);
  });

  it('una transición con duración fija dura entre 500 y 900 ms', () => {
    expect(playSeconds(undefined)).toBe(0.7);
    expect(playSeconds(0.1)).toBe(0.5);
    expect(playSeconds(3)).toBe(0.9);
  });

  it('dice si está antes, durante o después', () => {
    expect(transitionState(0)).toBe('before');
    expect(transitionState(0.4)).toBe('during');
    expect(transitionState(1)).toBe('after');
  });
});

describe('sceneTransition · todos los cuadros', () => {
  it.each(TRANSITION_PRESETS)('%s: en 0 no hay panel y en 1 lo cubre todo', (preset) => {
    const before = transitionFrame(preset, 0, size);
    expect(before.panel.opacity).toBe(0);
    expect(before.fx).toHaveLength(FX_COUNT[preset]);
    expect(before.fx.every((layer) => layer.opacity === 0)).toBe(true);

    const after = transitionFrame(preset, 1, size);
    expect(after.panel).toEqual({ clip: 'none', opacity: 1 });
    expect(after.fx.every((layer) => layer.opacity === 0)).toBe(true);
  });

  it.each(TRANSITION_PRESETS)('%s: a medio camino pinta el panel y sus adornos', (preset) => {
    for (const progress of [0.1, 0.35, 0.5, 0.75, 0.95]) {
      const frame = transitionFrame(preset, progress, size);
      expect(frame.fx).toHaveLength(FX_COUNT[preset]);
      expect(typeof frame.panel.clip).toBe('string');
      const texts = [frame.panel, ...frame.fx].flatMap((layer) => [layer.clip, layer.transform]);
      // Ninguna cuenta se rompe: nada de NaN ni de infinitos en lo que se escribe.
      for (const text of texts) expect(text ?? '').not.toMatch(/NaN|Infinity/);
      for (const layer of frame.fx) {
        if (layer.opacity !== undefined) {
          expect(layer.opacity).toBeGreaterThanOrEqual(0);
          expect(layer.opacity).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('solo escribe clip-path, transform y opacity', () => {
    for (const preset of TRANSITION_PRESETS) {
      const frame = transitionFrame(preset, 0.5, size);
      for (const layer of [frame.panel, ...frame.fx]) {
        expect(Object.keys(layer).every((key) => ['clip', 'transform', 'opacity'].includes(key)));
      }
    }
  });

  it('acota el avance', () => {
    expect(transitionFrame('iris', -3, size)).toEqual(transitionFrame('iris', 0, size));
    expect(transitionFrame('iris', 7, size)).toEqual(transitionFrame('iris', 1, size));
  });
});

describe('sceneTransition · brush', () => {
  it('empieza fuera de la pantalla y termina cubriéndola', () => {
    expect(Math.max(...brushFront(0).map(([x]) => x))).toBeLessThan(0);
    const end = brushFront(1).slice(1, -1);
    expect(Math.min(...end.map(([x]) => x))).toBeGreaterThanOrEqual(100);
  });

  it('las franjas avanzan a destiempo y las cerdas son desiguales', () => {
    const xs = brushFront(0.5)
      .slice(1, -1)
      .map(([x]) => x);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(20);
    expect(new Set(xs.map((x) => x.toFixed(1))).size).toBeGreaterThan(12);
  });

  it('el mismo avance da siempre el mismo dibujo', () => {
    expect(brushFront(0.4, 1)).toEqual(brushFront(0.4, 1));
    expect(brushFront(0.4, 1)).not.toEqual(brushFront(0.4, 5));
    expect(noise(3, 2)).toBe(noise(3, 2));
    expect(noise(3, 2)).toBeGreaterThanOrEqual(0);
    expect(noise(3, 2)).toBeLessThan(1);
  });
});

describe('sceneTransition · formas', () => {
  it('la hoja y la roseta rodean al origen', () => {
    for (const shape of [leafPoints(), rosettePoints()]) {
      expect(shape.some(([x]) => x > 0) && shape.some(([x]) => x < 0)).toBe(true);
      expect(shape.some(([, y]) => y > 0) && shape.some(([, y]) => y < 0)).toBe(true);
    }
  });

  it('la roseta tiene seis pétalos: su radio va de `inner` a 1', () => {
    const radii = rosettePoints(6, 72, 0.42).map(([x, y]) => Math.hypot(x, y));
    expect(Math.max(...radii)).toBeCloseTo(1, 5);
    expect(Math.min(...radii)).toBeCloseTo(0.42, 1);
  });

  it('girar conserva las distancias', () => {
    const [point] = rotatePoints([[1, 0]], 90);
    expect(point?.[0]).toBeCloseTo(0);
    expect(point?.[1]).toBeCloseTo(1);
  });
});

describe('sceneTransition · pageTurn', () => {
  const square: [number, number][] = [
    [0, 0],
    [10, 0],
    [10, 10],
    [0, 10],
  ];

  it('recorta un polígono con un semiplano', () => {
    const left = clipByHalfPlane(square, [4, 0], [1, 0]);
    expect(Math.max(...left.map(([x]) => x))).toBeCloseTo(4);
    const right = clipByHalfPlane(square, [4, 0], [1, 0], true);
    expect(Math.min(...right.map(([x]) => x))).toBeCloseTo(4);
    expect(clipByHalfPlane(square, [-5, 0], [1, 0])).toEqual([]);
  });

  it('refleja un punto respecto a una recta', () => {
    expect(reflectPoint([6, 3], [4, 0], [1, 0])).toEqual([2, 3]);
  });

  it('la página nueva crece desde la esquina y la solapa es su reflejo', () => {
    const early = pageTurn(0.2, size);
    const late = pageTurn(0.8, size);
    const area = (points: readonly (readonly [number, number])[]) =>
      Math.abs(
        points.reduce((sum, [x, y], index) => {
          const [nx, ny] = points[(index + 1) % points.length] ?? [0, 0];
          return sum + x * ny - nx * y;
        }, 0) / 2,
      );
    expect(area(late.page)).toBeGreaterThan(area(early.page));
    expect(area(early.flap)).toBeCloseTo(area(early.page), 3);
    expect(area(pageTurn(1, size).page)).toBeCloseTo(size.width * size.height, 0);
    expect(pageTurn(0, size).page.length).toBeLessThan(3);
  });
});

describe('sceneTransition · losas, diagonales, apagón y giro', () => {
  it('la losa del centro cae primero y todas terminan abajo', () => {
    const mid = slabDrops(0.4);
    expect(mid[1]).toBeGreaterThan(mid[0] ?? 0);
    expect(mid[0]).toBeGreaterThan(mid[2] ?? 0);
    expect(slabDrops(0)).toEqual([-2, -2, -2]);
    expect(slabDrops(1).every((y) => y >= 100)).toBe(true);
  });

  it('una banda diagonal se atrasa abajo', () => {
    expect(diagonalBand(10, 30, 20)).toBe('polygon(10% 0%, 30% 0%, 10% 100%, -10% 100%)');
  });

  it('el apagón llega a negro total antes de cambiar de capítulo y vuelve a la luz', () => {
    expect(blackoutDark(0)).toBe(0);
    expect(blackoutDark(BLACKOUT_SWAP)).toBe(1);
    expect(blackoutDark(1)).toBe(0);
    // Parpadea: no baja ni sube de corrido.
    const samples = Array.from({ length: 200 }, (_, index) => blackoutDark(index / 199));
    const levels = samples.filter((value, index) => index === 0 || value !== samples[index - 1]);
    const turns = levels.filter(
      (value, index) =>
        index > 0 &&
        index < levels.length - 1 &&
        (value - (levels[index - 1] ?? 0)) * ((levels[index + 1] ?? 0) - value) < 0,
    );
    expect(turns.length).toBeGreaterThanOrEqual(4);
    expect(transitionFrame('blackout', 0.3, size).panel.opacity).toBe(0);
    expect(transitionFrame('blackout', 0.5, size).panel.opacity).toBe(1);
  });

  it('el barrido de reloj va de nada a todo', () => {
    expect(clockClip(0)).toBe('inset(50%)');
    expect(clockClip(1)).toBe('none');
    expect(clockClip(0.5)).toMatch(/^polygon\(50% 50%, 50% -100%/);
  });

  it('el anillo tiene quince marcas', () => {
    expect(tickRingSvg(15).match(/<rect /g)).toHaveLength(15);
    expect(tickRingSvg(15).length).toBeLessThan(2500);
  });
});
