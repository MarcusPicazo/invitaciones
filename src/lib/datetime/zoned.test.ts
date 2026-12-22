import { describe, expect, it } from 'vitest';

import {
  countdownParts,
  formatLocalDate,
  localDateParts,
  parseLocalDate,
  zonedTimeToEpochMs,
} from './zoned';

describe('zonedTimeToEpochMs', () => {
  it('convierte la hora local de Ciudad de México (UTC-6, sin horario de verano)', () => {
    expect(zonedTimeToEpochMs('2027-04-17', '17:00', 'America/Mexico_City')).toBe(
      Date.UTC(2027, 3, 17, 23, 0),
    );
  });

  it('respeta el horario de verano de Estados Unidos', () => {
    // Julio: Nueva York está en UTC-4. Enero: UTC-5.
    expect(zonedTimeToEpochMs('2027-07-10', '18:00', 'America/New_York')).toBe(
      Date.UTC(2027, 6, 10, 22, 0),
    );
    expect(zonedTimeToEpochMs('2027-01-10', '18:00', 'America/New_York')).toBe(
      Date.UTC(2027, 0, 10, 23, 0),
    );
  });

  it('funciona con zonas al este de UTC', () => {
    expect(zonedTimeToEpochMs('2027-06-12', '09:30', 'Asia/Tokyo')).toBe(
      Date.UTC(2027, 5, 12, 0, 30),
    );
  });

  it('rechaza formatos inválidos', () => {
    expect(() => parseLocalDate('17/04/2027')).toThrow(RangeError);
    expect(() => zonedTimeToEpochMs('2027-04-17', '5pm', 'UTC')).toThrow(RangeError);
  });
});

describe('formatLocalDate', () => {
  it('muestra el día del lugar del evento en cada idioma', () => {
    expect(formatLocalDate('es-MX', '2027-04-17', '17:00', { day: 'numeric', month: 'long' })).toBe(
      '17 de abril',
    );
    expect(formatLocalDate('en-US', '2027-04-17', '17:00', { day: 'numeric', month: 'long' })).toBe(
      'April 17',
    );
  });

  it('no se recorre de día con horas cercanas a la medianoche', () => {
    expect(formatLocalDate('es-MX', '2027-04-17', '23:30', { weekday: 'long' })).toBe('sábado');
    expect(formatLocalDate('es-MX', '2027-04-17', '00:15', { weekday: 'long' })).toBe('sábado');
  });

  it('entrega las partes por separado', () => {
    const parts = localDateParts('en-US', '2027-06-12', '18:00', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    expect(parts).toMatchObject({ day: '12', month: '06', year: '2027' });
  });
});

describe('countdownParts', () => {
  it('separa el tiempo restante', () => {
    const target = Date.UTC(2027, 0, 2, 3, 4, 5);
    const now = Date.UTC(2027, 0, 1, 0, 0, 0);
    expect(countdownParts(target, now)).toEqual({
      done: false,
      days: 1,
      hours: 3,
      minutes: 4,
      seconds: 5,
    });
  });

  it('se queda en cero cuando el evento ya pasó', () => {
    expect(countdownParts(1000, 5000)).toEqual({
      done: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
  });
});
