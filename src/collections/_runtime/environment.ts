'use client';

import { useSyncExternalStore } from 'react';

import { REDUCED_MOTION_QUERY } from './prepaint';

/**
 * Lo que el dispositivo del invitado pide: menos movimiento o modo ligero.
 *
 * En el servidor siempre se asume "movimiento completo, modo normal". Para que
 * no haya un destello antes de que React arranque, `PREPAINT_SCRIPT` (en `prepaint.ts`) marca
 * `<html data-motion="reduced">` y `<html data-lite="true">` antes del primer
 * pintado, y los estilos de las colecciones responden a esos atributos.
 */

function subscribeToQuery(query: string) {
  return (onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  };
}

const subscribeReducedMotion = subscribeToQuery(REDUCED_MOTION_QUERY);
const noopSubscribe = () => () => {};

/** `true` si el sistema del invitado pide reducir el movimiento. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

interface NavigatorHints {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
}

function detectLiteMode(): boolean {
  const hints = navigator as Navigator & NavigatorHints;
  if (hints.connection?.saveData) return true;
  if (hints.connection?.effectiveType && /(^|-)2g$/.test(hints.connection.effectiveType)) {
    return true;
  }
  if (typeof hints.deviceMemory === 'number' && hints.deviceMemory <= 2) return true;
  return window.matchMedia('(prefers-reduced-data: reduce)').matches;
}

/** `true` si el dispositivo pide ahorro de datos o tiene poca memoria. */
export function useLiteMode(): boolean {
  return useSyncExternalStore(noopSubscribe, detectLiteMode, () => false);
}

/** `true` si hay un puntero fino (ratón): habilita efectos que siguen al cursor. */
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    subscribeToQuery('(hover: hover) and (pointer: fine)'),
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    () => false,
  );
}
