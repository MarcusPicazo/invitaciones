import { describe, expect, it } from 'vitest';

import { DEFAULT_FOCUS, getLastFocus, particlesForEvent, setLastFocus } from './last-focus';

describe('última colección en foco', () => {
  it('sin foco, confeti con los colores de la marca', () => {
    expect(getLastFocus()).toBe(DEFAULT_FOCUS);
  });

  it('pétalos para bodas y confeti para las fiestas', () => {
    expect(particlesForEvent('wedding')).toBe('petals');
    expect(particlesForEvent('quince')).toBe('confetti');
    expect(particlesForEvent('sweet16')).toBe('confetti');
    expect(particlesForEvent('graduation')).toBe('confetti');
    expect(particlesForEvent(undefined)).toBe('confetti');
  });

  it('recuerda la última y nunca se queda sin colores', () => {
    setLastFocus({ kind: 'petals', colors: ['#D96F4E'] });
    expect(getLastFocus()).toEqual({ kind: 'petals', colors: ['#D96F4E'] });
    setLastFocus({ kind: 'petals', colors: [] });
    expect(getLastFocus().colors).toEqual(DEFAULT_FOCUS.colors);
  });
});
