'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

import type { MotionControl } from '../_contract/types';

import { MOTION_OFF_KEY, REDUCED_MOTION_QUERY } from './prepaint';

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

const MOTION_SWITCH_EVENT = 'motion-switch-change';

function subscribeToMotionSwitch(onChange: () => void) {
  window.addEventListener(MOTION_SWITCH_EVENT, onChange);
  // Otra pestaña del mismo sitio cambió el interruptor.
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(MOTION_SWITCH_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** Elección del invitado cuando el navegador no deja guardar (modo privado estricto). */
let unsavedMotionOff = false;

function readMotionOff(): boolean {
  try {
    return window.localStorage.getItem(MOTION_OFF_KEY) === '1';
  } catch {
    return unsavedMotionOff;
  }
}

/**
 * Interruptor "Animaciones ON/OFF" del invitado. La elección se guarda en su
 * navegador (`localStorage`) y la comparten todas las piezas. `PREPAINT_SCRIPT`
 * lee la misma clave antes del primer pintado, así que no hay destello.
 */
export function useMotionSwitch(): MotionControl {
  const off = useSyncExternalStore(subscribeToMotionSwitch, readMotionOff, () => false);
  const setEnabled = useCallback((enabled: boolean) => {
    unsavedMotionOff = !enabled;
    try {
      if (enabled) window.localStorage.removeItem(MOTION_OFF_KEY);
      else window.localStorage.setItem(MOTION_OFF_KEY, '1');
    } catch {
      // Sin almacenamiento la elección dura lo que dure la página.
    }
    // `PREPAINT_SCRIPT` pudo marcar <html> al cargar: al encender de nuevo se
    // quita la marca, salvo que el sistema o la dirección sigan pidiendo calma.
    const forced = /[?&]motion=(reduced|minimo)\b/.test(window.location.search);
    if (enabled && !forced && !window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      document.documentElement.removeAttribute('data-motion');
    }
    window.dispatchEvent(new Event(MOTION_SWITCH_EVENT));
  }, []);
  return useMemo(() => ({ enabled: !off, setEnabled }), [off, setEnabled]);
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
