import { describe, expect, it } from 'vitest';

import {
  createHoldTimer,
  holdDuration,
  holdProgress,
  TEAR_THRESHOLD,
  tearProgress,
} from './confirm.logic';

describe('Confirm', () => {
  it('en mínimo no hay que mantener presionado', () => {
    expect(holdDuration('cine', 1400)).toBe(1400);
    expect(holdDuration('suave', 1400)).toBe(1400);
    expect(holdDuration('minimo', 1400)).toBe(0);
    expect(holdDuration('cine', -5)).toBe(0);
  });

  it('avance de mantener presionado', () => {
    expect(holdProgress(0, 1400)).toBe(0);
    expect(holdProgress(700, 1400)).toBe(0.5);
    expect(holdProgress(5000, 1400)).toBe(1);
    expect(holdProgress(0, 0)).toBe(1);
  });

  it('el temporizador completa solo si se mantuvo lo suficiente', () => {
    const timer = createHoldTimer(1000);
    expect(timer.isPressed()).toBe(false);
    expect(timer.progress(50)).toBe(0);

    timer.press(100);
    expect(timer.isPressed()).toBe(true);
    expect(timer.progress(600)).toBe(0.5);
    expect(timer.release(600)).toBe(false);
    expect(timer.isPressed()).toBe(false);

    timer.press(2000);
    expect(timer.release(3000)).toBe(true);
  });

  it('soltar reinicia el avance y un segundo press no lo adelanta', () => {
    const timer = createHoldTimer(1000);
    timer.press(0);
    timer.press(900);
    expect(timer.progress(950)).toBe(0.95);
    timer.release(950);
    timer.press(1000);
    expect(timer.progress(1100)).toBe(0.1);
  });

  it('el boleto se rasga al arrastrar casi la mitad de su ancho', () => {
    expect(tearProgress(0, 300)).toBe(0);
    expect(tearProgress(300 * TEAR_THRESHOLD, 300)).toBe(1);
    expect(tearProgress(-300, 300)).toBe(1);
    expect(tearProgress(30, 300)).toBeLessThan(1);
    expect(tearProgress(30, 0)).toBe(0);
  });
});
