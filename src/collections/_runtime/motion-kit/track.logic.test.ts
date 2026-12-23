import { describe, expect, it } from 'vitest';

import {
  itemStops,
  nearestIndex,
  progressForStop,
  stepStop,
  trackDistance,
  trackEdges,
  trackKey,
} from './track.logic';

describe('track · medidas', () => {
  it('el recorrido es lo que la pista sobresale de la ventana', () => {
    expect(trackDistance(2400, 1000)).toBe(1400);
    expect(trackDistance(600, 1000)).toBe(0);
  });

  it('las últimas paradas se topan con el final del recorrido', () => {
    expect(itemStops([0, 500, 1000, 1500, 2000], 1400)).toEqual([0, 500, 1000, 1400, 1400]);
    expect(itemStops([-12, 300], 0)).toEqual([0, 0]);
  });

  it('una parada casi al final se funde con el final', () => {
    expect(itemStops([0, 316, 632, 948, 1264, 1580], 1272)).toEqual([0, 316, 632, 948, 1272, 1272]);
    expect(stepStop(itemStops([0, 316, 632, 948, 1264, 1580], 1272), 1272, -1)).toBe(948);
  });
});

describe('track · paradas', () => {
  const stops = [0, 500, 1000, 1400, 1400];

  it('encuentra la parada más cercana', () => {
    expect(nearestIndex(stops, 0)).toBe(0);
    expect(nearestIndex(stops, 240)).toBe(0);
    expect(nearestIndex(stops, 260)).toBe(1);
    expect(nearestIndex(stops, 1400)).toBe(3);
    expect(nearestIndex([], 100)).toBe(0);
  });

  it('siguiente y anterior siempre mueven algo', () => {
    expect(stepStop(stops, 0, 1)).toBe(500);
    expect(stepStop(stops, 510, 1)).toBe(1000);
    expect(stepStop(stops, 1000, 1)).toBe(1400);
    expect(stepStop(stops, 1400, -1)).toBe(1000);
    expect(stepStop(stops, 480, -1)).toBe(0);
  });

  it('en los extremos se queda donde está', () => {
    expect(stepStop(stops, 1400, 1)).toBe(1400);
    expect(stepStop(stops, 0, -1)).toBe(0);
    expect(stepStop([], 0, 1)).toBe(0);
  });

  it('detecta los extremos para desactivar los botones', () => {
    expect(trackEdges(0, 1400)).toEqual({ atStart: true, atEnd: false });
    expect(trackEdges(700, 1400)).toEqual({ atStart: false, atEnd: false });
    expect(trackEdges(1399, 1400)).toEqual({ atStart: false, atEnd: true });
    expect(trackEdges(0, 0)).toEqual({ atStart: true, atEnd: true });
  });

  it('convierte una parada en avance de la pista fijada', () => {
    expect(progressForStop(700, 1400)).toBe(0.5);
    expect(progressForStop(9000, 1400)).toBe(1);
    expect(progressForStop(100, 0)).toBe(0);
  });
});

describe('track · teclado', () => {
  it('flechas, Inicio y Fin', () => {
    expect(trackKey('ArrowRight')).toBe('next');
    expect(trackKey('ArrowLeft')).toBe('previous');
    expect(trackKey('Home')).toBe('first');
    expect(trackKey('End')).toBe('last');
    expect(trackKey('Enter')).toBeNull();
  });
});
