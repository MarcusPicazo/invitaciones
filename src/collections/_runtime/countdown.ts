'use client';

import { useSyncExternalStore } from 'react';

import { countdownParts, type CountdownParts } from '@/lib/datetime/zoned';

function subscribeToSeconds(onTick: () => void) {
  const timer = window.setInterval(onTick, 1000);
  return () => window.clearInterval(timer);
}

const currentSecond = () => Math.floor(Date.now() / 1000);
const noSecond = () => null;

/**
 * Cuenta regresiva hacia `targetMs`, actualizada cada segundo.
 *
 * Devuelve `null` en el servidor y en el primer pintado (el servidor no sabe
 * qué hora es para el invitado): la pieza debe mostrar un marcador como "--".
 */
export function useCountdown(targetMs: number): CountdownParts | null {
  const second = useSyncExternalStore(subscribeToSeconds, currentSecond, noSecond);
  return second === null ? null : countdownParts(targetMs, second * 1000);
}

/** Número con ceros a la izquierda: 7 → "07". */
export function pad(value: number, length = 2): string {
  return String(value).padStart(length, '0');
}
