import { describe, expect, it } from 'vitest';

import {
  createBurst,
  createParticle,
  PARTICLE_LIMIT_DESKTOP,
  PARTICLE_LIMIT_MOBILE,
  PARTICLE_VARIANTS,
  particleBudget,
  pruneDead,
  seededRandom,
  stepParticle,
  wrap,
  type ParticleVariant,
} from './particles.logic';

const bounds = { width: 400, height: 800 };
const VARIANTS = Object.keys(PARTICLE_VARIANTS) as ParticleVariant[];

describe('presupuesto de partículas', () => {
  it('nunca pasa de 300 en móvil ni de 600 en escritorio', () => {
    for (const variant of VARIANTS) {
      const mobile = particleBudget({
        variant,
        width: 4000,
        height: 4000,
        level: 'cine',
        mobile: true,
        density: 50,
      });
      const desktop = particleBudget({
        variant,
        width: 4000,
        height: 4000,
        level: 'cine',
        mobile: false,
        density: 50,
      });
      expect(mobile).toBe(PARTICLE_LIMIT_MOBILE);
      expect(desktop).toBe(PARTICLE_LIMIT_DESKTOP);
    }
  });

  it('en mínimo no hay partículas y en suave hay menos', () => {
    const input = { variant: 'petals' as const, width: 390, height: 844, mobile: true };
    const cine = particleBudget({ ...input, level: 'cine' });
    const suave = particleBudget({ ...input, level: 'suave' });
    expect(particleBudget({ ...input, level: 'minimo' })).toBe(0);
    expect(cine).toBeGreaterThan(0);
    expect(suave).toBeLessThan(cine);
  });

  it('las variantes pesadas se recortan más en suave', () => {
    const input = { width: 1000, height: 1000, mobile: false, density: 1 };
    const heavy = particleBudget({ ...input, variant: 'confetti', level: 'suave' });
    const heavyFull = particleBudget({ ...input, variant: 'confetti', level: 'cine' });
    expect(heavy / heavyFull).toBeCloseTo(0.3, 1);
  });

  it('un lienzo sin tamaño no pide partículas', () => {
    expect(
      particleBudget({ variant: 'stars', width: 0, height: 500, level: 'cine', mobile: true }),
    ).toBe(0);
  });
});

describe('física', () => {
  it('el azar con semilla es repetible', () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(a()).toBeGreaterThanOrEqual(0);
    expect(a()).toBeLessThan(1);
  });

  it('crea partículas dentro del lienzo y con color válido', () => {
    const random = seededRandom(1);
    for (const variant of VARIANTS) {
      const particle = createParticle(variant, bounds, random, 3);
      const [min, max] = PARTICLE_VARIANTS[variant].size;
      expect(particle.x).toBeGreaterThanOrEqual(0);
      expect(particle.x).toBeLessThanOrEqual(bounds.width);
      expect(particle.size).toBeGreaterThanOrEqual(min);
      expect(particle.size).toBeLessThanOrEqual(max);
      expect([0, 1, 2]).toContain(particle.color);
      expect(particle.life).toBe(Infinity);
    }
  });

  it('los pétalos caen y las burbujas suben', () => {
    const random = seededRandom(3);
    const petal = createParticle('petals', bounds, random);
    const bubble = createParticle('bubbles', bounds, random);
    const petalY = petal.y;
    const bubbleY = bubble.y;
    petal.y = 400;
    bubble.y = 400;
    stepParticle(petal, PARTICLE_VARIANTS.petals, 16, bounds, null, 0);
    stepParticle(bubble, PARTICLE_VARIANTS.bubbles, 16, bounds, null, 0);
    expect(petal.y).toBeGreaterThan(400);
    expect(bubble.y).toBeLessThan(400);
    expect(petalY).toBeTypeOf('number');
    expect(bubbleY).toBeTypeOf('number');
  });

  it('el puntero empuja a las que están cerca y deja en paz a las lejanas', () => {
    const config = PARTICLE_VARIANTS.fireflies;
    const near = createParticle('fireflies', bounds, seededRandom(5));
    const far = createParticle('fireflies', bounds, seededRandom(5));
    Object.assign(near, { x: 210, y: 400, vx: 0, vy: 0, baseVx: 0, baseVy: 0 });
    Object.assign(far, { x: 390, y: 790, vx: 0, vy: 0, baseVx: 0, baseVy: 0 });
    const pointer = { x: 200, y: 400 };
    stepParticle(near, config, 16, bounds, pointer, 0);
    stepParticle(far, config, 16, bounds, pointer, 0);
    expect(near.vx).toBeGreaterThan(0);
    expect(far.vx).toBe(0);
  });

  it('después del empujón vuelve a su velocidad de crucero', () => {
    const config = { ...PARTICLE_VARIANTS.petals, sway: 0 };
    const particle = createParticle('petals', bounds, seededRandom(9));
    particle.vx = 500;
    for (let frame = 0; frame < 400; frame += 1) {
      stepParticle(particle, config, 16, bounds, null, frame * 0.016);
    }
    expect(particle.vx).toBeCloseTo(particle.baseVx, 1);
  });

  it('lo que sale por un lado entra por el otro', () => {
    expect(wrap(-30, 400, 20)).toBe(410);
    expect(wrap(430, 400, 20)).toBe(-10);
    expect(wrap(200, 400, 20)).toBe(200);
    const particle = createParticle('petals', bounds, seededRandom(2));
    particle.y = bounds.height + particle.size * 2 + 1;
    stepParticle(particle, PARTICLE_VARIANTS.petals, 16, bounds, null, 0);
    expect(particle.y).toBeLessThan(0);
  });

  it('un cuadro larguísimo no lanza la partícula fuera', () => {
    const particle = createParticle('confetti', bounds, seededRandom(4));
    const before = particle.y;
    stepParticle(particle, { ...PARTICLE_VARIANTS.confetti, sway: 0 }, 5000, bounds, null, 0);
    expect(Math.abs(particle.y - before)).toBeLessThan(PARTICLE_VARIANTS.confetti.fall[1] * 0.06);
  });

  it('el estallido muere y se limpia', () => {
    const burst = createBurst({ x: 100, y: 100 }, 20, seededRandom(8), 4);
    expect(burst).toHaveLength(20);
    expect(burst.every((particle) => Number.isFinite(particle.life))).toBe(true);
    let alive = burst;
    for (let frame = 0; frame < 200; frame += 1) {
      alive.forEach((particle) =>
        stepParticle(particle, PARTICLE_VARIANTS.confetti, 16, bounds, null, frame * 0.016),
      );
      alive = pruneDead(alive);
    }
    expect(alive).toHaveLength(0);
    expect(createBurst({ x: 0, y: 0 }, -5, Math.random)).toHaveLength(0);
  });
});
