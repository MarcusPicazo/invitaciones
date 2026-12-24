import { describe, expect, it } from 'vitest';

import {
  BLEED,
  BRUSH_PASSES,
  brushPath,
  coverPose,
  curve,
  mixPose,
  passProgress,
  passReach,
  pipPose,
  pipWidth,
  poseStyle,
  safeFocal,
  windowPose,
} from './motion';

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };
const FOCAL = { x: 0.52, y: 0.62 };

/** Todas las coordenadas x de un `path(…)`. */
function xs(path: string): number[] {
  const numbers = path.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  return numbers.filter((_, index) => index % 2 === 0);
}

describe('curvas de Velo', () => {
  it('empiezan en 0, terminan en 1 y no retroceden', () => {
    for (const name of ['seda', 'caida', 'brocha'] as const) {
      expect(curve[name](0)).toBeCloseTo(0, 5);
      expect(curve[name](1)).toBeCloseTo(1, 5);
      let last = 0;
      for (let step = 1; step <= 20; step += 1) {
        const value = curve[name](step / 20);
        expect(value).toBeGreaterThanOrEqual(last - 1e-6);
        last = value;
      }
    }
  });

  it('la seda arranca pronto y la caída tarda', () => {
    expect(curve.seda(0.25)).toBeGreaterThan(0.5);
    expect(curve.caida(0.25)).toBeLessThan(0.2);
  });
});

describe('brochazo', () => {
  it('antes de empezar no pinta nada', () => {
    expect(brushPath(0, 390, 844)).toBe('inset(0 100% 0 0)');
  });

  it('las pasadas arrancan una tras otra y todas terminan', () => {
    // Empieza la de abajo: lo que queda del capítulo anterior está arriba.
    expect(passProgress(0.1, BRUSH_PASSES - 1)).toBeGreaterThan(0);
    expect(passProgress(0.1, 0)).toBe(0);
    for (let pass = 0; pass < BRUSH_PASSES; pass += 1) expect(passProgress(1, pass)).toBe(1);
  });

  it('al terminar, hasta los valles entre cerdas pasaron el borde', () => {
    // Menos el vaivén de un valle (6 % del ancho) sigue quedando fuera de la pantalla.
    expect(passReach(1) - 0.06).toBeGreaterThan(1);
    expect(passReach(0) + 0.22).toBeLessThan(0);
  });

  it('es un trazo curvo, una pasada por subtrazo, y siempre el mismo', () => {
    const path = brushPath(0.5, 390, 844);
    expect(path.startsWith("path('M")).toBe(true);
    expect(path).toContain('C');
    expect(path).toContain('Q');
    expect(path.match(/M/g)?.length).toBeGreaterThanOrEqual(3);
    expect(brushPath(0.5, 390, 844)).toBe(path);
    expect(brushPath(0.5, 390, 844, 2)).not.toBe(path);
  });

  it('a medio camino las pasadas van y vienen: una entra por la izquierda y otra por la derecha', () => {
    const passes = brushPath(0.2, 1000, 800).slice(6, -2).split('Z').filter(Boolean);
    const [upper, lower] = passes.slice(-2);
    // La de más abajo (par) entra por la izquierda; la de encima (impar), por la derecha.
    expect(Math.min(...xs(lower ?? ''))).toBeLessThan(0);
    expect(Math.max(...xs(lower ?? ''))).toBeLessThan(1000);
    expect(Math.max(...xs(upper ?? ''))).toBeGreaterThan(1000);
    expect(Math.min(...xs(upper ?? ''))).toBeGreaterThan(0);
  });

  it('completo cubre todo el ancho en cada pasada', () => {
    const passes = brushPath(1, 1000, 800).slice(6, -2).split('Z').filter(Boolean);
    expect(passes).toHaveLength(BRUSH_PASSES);
    for (const pass of passes) {
      const values = xs(pass);
      expect(Math.min(...values)).toBeLessThan(0);
      expect(Math.max(...values)).toBeGreaterThan(1000);
    }
  });
});

describe('portada', () => {
  it('el punto focal se aleja de los bordes', () => {
    expect(safeFocal({ x: 0.02, y: 0.99 })).toEqual({ x: 0.3, y: 0.68 });
    expect(safeFocal(undefined)).toEqual({ x: 0.5, y: 0.5 });
  });

  it('la ventana del primer pintado cabe en la pantalla', () => {
    for (const viewport of [PHONE, DESKTOP]) {
      const pose = windowPose(viewport, safeFocal(FOCAL));
      for (const side of pose.inset) expect(side).toBeGreaterThan(0);
      expect(pose.inset[0] + pose.inset[2]).toBeLessThan(100);
      expect(pose.inset[1] + pose.inset[3]).toBeLessThan(100);
      expect(pose.scale).toBe(1);
    }
  });

  it('la miniatura queda en la esquina de abajo a la derecha, entera y en 4:5', () => {
    for (const viewport of [PHONE, DESKTOP]) {
      const pose = pipPose(viewport, FOCAL, { margin: 14 });
      const [top, right, bottom, left] = pose.inset;
      const shownWidth = viewport.width * (1 - (left + right) / 100) * pose.scale;
      const shownHeight = viewport.height * (1 - (top + bottom) / 100) * pose.scale;
      expect(shownWidth).toBeCloseTo(pipWidth(viewport), 3);
      expect(shownWidth / shownHeight).toBeCloseTo(0.8, 3);
      // Centro del recorte, ya transformado.
      const cropX = viewport.width * (left / 100 + (1 - (left + right) / 100) / 2);
      const cropY = viewport.height * (top / 100 + (1 - (top + bottom) / 100) / 2);
      const centerX =
        viewport.width / 2 + pose.x * viewport.width + (cropX - viewport.width / 2) * pose.scale;
      const centerY =
        viewport.height / 2 + pose.y * viewport.height + (cropY - viewport.height / 2) * pose.scale;
      expect(centerX + shownWidth / 2).toBeCloseTo(viewport.width - 14, 3);
      expect(centerY + shownHeight / 2).toBeCloseTo(viewport.height - 14, 3);
    }
  });

  it('crece a sangre, descansa y luego se encoge a miniatura', () => {
    const focal = safeFocal(FOCAL);
    expect(coverPose(0, 0, PHONE, focal)).toEqual(windowPose(PHONE, focal));
    expect(coverPose(1, 0, PHONE, focal)).toEqual(BLEED);
    expect(coverPose(1, 1, PHONE, focal)).toEqual(pipPose(PHONE, focal));
    const half = coverPose(1, 0.5, PHONE, focal);
    expect(half.scale).toBeLessThan(1);
    expect(half.scale).toBeGreaterThan(pipPose(PHONE, focal).scale);
  });

  it('a sangre no recorta; en miniatura el radio no se encoge con la escala', () => {
    expect(poseStyle(BLEED).clipPath).toBe('none');
    const pose = pipPose(PHONE, FOCAL);
    expect(poseStyle(pose).clipPath).toContain(`round ${(3 / pose.scale).toFixed(1)}px`);
    expect(poseStyle(mixPose(BLEED, pose, 0.5)).transform).toContain('scale(');
  });
});
