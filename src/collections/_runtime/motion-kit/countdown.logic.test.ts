import { describe, expect, it } from 'vitest';

import {
  constellationHands,
  countdownGroups,
  countdownLine,
  defaultChange,
  describeCountdown,
  fallenPetals,
  hasScenery,
  isCountdownSkin,
  ringStars,
  sandFallen,
  scrambleGlyph,
  spokenCountdown,
  type CountdownLabels,
} from './countdown.logic';

const labels: CountdownLabels = {
  days: (value) => (value === 1 ? 'día' : 'días'),
  hours: (value) => (value === 1 ? 'hora' : 'horas'),
  minutes: (value) => (value === 1 ? 'minuto' : 'minutos'),
  seconds: 'segundos',
  done: 'Hoy es el día',
  soon: 'Menos de un minuto',
};

const parts = (days: number, hours: number, minutes: number, seconds: number) => ({
  done: false,
  days,
  hours,
  minutes,
  seconds,
});

describe('countdown · grupos', () => {
  it('rellena con ceros y respeta el orden pedido', () => {
    expect(countdownGroups(parts(123, 4, 5, 6))).toEqual([
      { unit: 'days', value: 123, digits: '123' },
      { unit: 'hours', value: 4, digits: '04' },
      { unit: 'minutes', value: 5, digits: '05' },
      { unit: 'seconds', value: 6, digits: '06' },
    ]);
    expect(countdownGroups(parts(1, 2, 3, 4), ['days', 'hours']).map((g) => g.unit)).toEqual([
      'days',
      'hours',
    ]);
  });

  it('sin datos pinta guiones del mismo ancho', () => {
    expect(countdownGroups(null, ['days'])).toEqual([{ unit: 'days', value: -1, digits: '––' }]);
  });
});

describe('countdown · lo que se lee', () => {
  it('con días por delante solo cambia cada hora', () => {
    const a = describeCountdown(spokenCountdown(parts(12, 4, 59, 59)), labels);
    const b = describeCountdown(spokenCountdown(parts(12, 4, 0, 0)), labels);
    expect(a).toBe('12 días, 4 horas');
    expect(b).toBe(a);
    expect(describeCountdown(spokenCountdown(parts(1, 0, 30, 0)), labels)).toBe('1 día');
  });

  it('el último día cambia cada diez minutos y la última hora cada minuto', () => {
    expect(describeCountdown(spokenCountdown(parts(0, 3, 47, 12)), labels)).toBe(
      '3 horas, 40 minutos',
    );
    expect(describeCountdown(spokenCountdown(parts(0, 1, 5, 0)), labels)).toBe('1 hora');
    expect(describeCountdown(spokenCountdown(parts(0, 0, 1, 30)), labels)).toBe('1 minuto');
  });

  it('nunca anuncia segundos', () => {
    const spoken = spokenCountdown(parts(0, 0, 0, 42));
    expect(spoken.soon).toBe(true);
    expect(describeCountdown(spoken, labels)).toBe('Menos de un minuto');
    expect(describeCountdown(spoken, { ...labels, soon: undefined })).toBe('< 1 minuto');
  });

  it('al llegar dice que llegó', () => {
    const done = { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    expect(describeCountdown(spokenCountdown(done), labels)).toBe('Hoy es el día');
    expect(countdownLine(done, labels)).toBe('Hoy es el día');
  });
});

describe('countdown · la línea del nivel mínimo', () => {
  it('es una frase sin segundos ni ceros a la izquierda', () => {
    expect(countdownLine(parts(12, 4, 32, 9), labels)).toBe('12 días · 4 horas · 32 minutos');
    expect(countdownLine(parts(0, 4, 1, 9), labels)).toBe('4 horas · 1 minuto');
    expect(countdownLine(parts(0, 0, 0, 9), labels)).toBe('Menos de un minuto');
    expect(countdownLine(parts(3, 0, 0, 0), labels, ['days'])).toBe('3 días');
  });
});

describe('countdown · pieles', () => {
  it('reconoce las seis pieles y su cambio de dígito', () => {
    expect(isCountdownSkin('sand')).toBe(true);
    expect(isCountdownSkin('boxes')).toBe(false);
    expect(defaultChange('flip')).toBe('flip');
    expect(defaultChange('pages')).toBe('flip');
    expect(defaultChange('neon')).toBe('scramble');
    expect(hasScenery('constellation')).toBe(true);
    expect(hasScenery('neon')).toBe(false);
  });

  it('el baile de un dígito siempre da una cifra', () => {
    for (let frame = 0; frame < 30; frame += 1) {
      expect(scrambleGlyph(frame, frame % 4)).toMatch(/^\d$/);
    }
    expect(scrambleGlyph(3, 1)).toBe(scrambleGlyph(3, 1));
  });

  it('el aro tiene 60 estrellas y la primera está arriba', () => {
    const stars = ringStars();
    expect(stars).toHaveLength(60);
    expect(stars[0]).toEqual({ x: 100, y: 6 });
  });

  it('las tres estrellas del tiempo se mueven con las horas, minutos y segundos', () => {
    const [hour, minute, second] = constellationHands(parts(0, 6, 30, 15));
    expect(hour).toEqual({ x: 152, y: 100 });
    expect(minute).toEqual({ x: 100, y: 174 });
    expect(second).toEqual({ x: 194, y: 100 });
  });

  it('la arena y los pétalos avanzan dentro del minuto', () => {
    expect(sandFallen(59)).toBe(0);
    expect(sandFallen(0)).toBe(1);
    expect(fallenPetals(59)).toBe(0);
    expect(fallenPetals(30)).toBe(5);
    expect(fallenPetals(0)).toBe(11);
  });
});
