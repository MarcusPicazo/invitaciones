import { describe, expect, it } from 'vitest';

import {
  crownAnchors,
  crownGems,
  crownPaths,
  crownStrokes,
  crownTips,
  CROWN_HEIGHT,
  depthGlow,
  openingStages,
  PEAKS,
  project,
  REST_POSE,
  seeded,
} from './geometry';

describe('corona de luz', () => {
  it('tiene un aro doble y dos lados por pico, con filigrana en los altos', () => {
    const strokes = crownStrokes(10);
    // 2 aros + 8 picos × 2 lados + 4 picos altos × 2 arcos de filigrana.
    expect(strokes).toHaveLength(2 + PEAKS * 2 + (PEAKS / 2) * 2);
    for (const stroke of strokes) {
      expect(stroke.points.length % 3).toBe(0);
      expect(Array.from(stroke.points).every(Number.isFinite)).toBe(true);
    }
  });

  it('cada lado de un pico acaba en su punta', () => {
    const tips = crownTips();
    expect(tips).toHaveLength(PEAKS);
    const strokes = crownStrokes(8);
    // Tras los dos aros, el primer trazo es un lado del pico 0.
    const first = strokes[2]?.points ?? new Float32Array();
    const end = first.length - 3;
    expect(first[end]).toBeCloseTo(tips[0]?.x ?? NaN, 5);
    expect(first[end + 1]).toBeCloseTo(tips[0]?.y ?? NaN, 5);
    expect(tips[0]?.y).toBeCloseTo(CROWN_HEIGHT, 5);
    // Los picos se alternan: alto, bajo.
    expect(tips[1]?.y).toBeLessThan(tips[0]?.y ?? 0);
  });

  it('reparte los destellos igual con la misma semilla y pone gemas en las puntas', () => {
    const strokes = crownStrokes(8);
    const anchors = crownAnchors(strokes, 60, 4);
    expect(anchors).toHaveLength(60);
    expect(anchors.filter((anchor) => anchor.gem)).toHaveLength(PEAKS);
    expect(crownAnchors(strokes, 60, 4)).toEqual(anchors);
    expect(crownAnchors(strokes, 3)).toHaveLength(3);
    expect(seeded(9)()).toBe(seeded(9)());
  });

  it('proyecta el frente más grande y más brillante que el fondo', () => {
    const out = { x: 0, y: 0, depth: 0 };
    const pose = { yaw: 0, pitch: 0 };
    const front = { ...project(1, CROWN_HEIGHT / 2, 1, pose, out) };
    const back = { ...project(1, CROWN_HEIGHT / 2, -1, pose, out) };
    expect(front.depth).toBeGreaterThan(back.depth);
    expect(front.x).toBeGreaterThan(back.x);
    expect(depthGlow(front.depth)).toBeGreaterThan(depthGlow(back.depth));
    expect(depthGlow(-5)).toBeCloseTo(0.28);
    expect(depthGlow(5)).toBe(1);
  });

  it('al girar media vuelta, lo de enfrente pasa atrás', () => {
    const out = { x: 0, y: 0, depth: 0 };
    const before = project(0, 0.4, 1, { yaw: 0, pitch: 0 }, out).depth;
    const after = project(0, 0.4, 1, { yaw: Math.PI, pitch: 0 }, out).depth;
    expect(before).toBeCloseTo(1);
    expect(after).toBeCloseTo(-1);
  });

  it('da trazos SVG limpios para la corona quieta', () => {
    const { front, back } = crownPaths();
    for (const path of [front, back]) {
      expect(path.startsWith('M')).toBe(true);
      expect(path).not.toContain('NaN');
      expect(path).toMatch(/^[ML0-9 -]+$/);
    }
    const gems = crownGems(REST_POSE);
    expect(gems).toHaveLength(PEAKS);
    // El pico del frente es el más brillante y queda centrado.
    expect(gems[0]?.x).toBe(0);
    expect(Math.max(...gems.map((gem) => gem.glow))).toBe(gems[0]?.glow);
  });

  it('ordena la apertura: juntar, encender y descender', () => {
    expect(openingStages(0)).toEqual({ gather: 0, draw: 0, drop: 0 });
    expect(openingStages(1)).toEqual({ gather: 1, draw: 1, drop: 1 });
    const middle = openingStages(0.5);
    expect(middle.gather).toBe(1);
    expect(middle.draw).toBeGreaterThan(0);
    expect(middle.draw).toBeLessThan(1);
    expect(middle.drop).toBe(0);
  });
});
