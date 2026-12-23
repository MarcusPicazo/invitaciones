'use client';

import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';

import { currentLenis } from './clock';
import type { MotionLevel } from './levels';
import { useMotionLevel } from './MotionLevel';

/**
 * Utilidades internas que comparten varios módulos de la biblioteca (no son API
 * para las colecciones): nivel resuelto, última versión de un valor, bloqueo de
 * scroll y detección de `position: sticky` utilizable.
 */

/** Nivel con el que se mueve un módulo: el forzado por su prop o el del contexto. */
export function useLevel(forced: MotionLevel | undefined): MotionLevel {
  const fromContext = useMotionLevel();
  return forced ?? fromContext;
}

/**
 * Guarda la última versión de un valor (casi siempre, callbacks de las props)
 * para leerla desde escuchas y cuadros del reloj sin volver a montar el efecto.
 */
export function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

const noopSubscribe = () => () => {};

/** `false` en el servidor y en el primer render del cliente; `true` después de hidratar. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Une clases, saltando las vacías. */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(' ');
}

let scrollLocks = 0;
let restoreScroll: (() => void) | undefined;

/**
 * Bloquea el scroll de la página (aperturas, cortinas). Lleva la cuenta: se
 * libera cuando el último que lo pidió lo suelta. Devuelve cómo soltarlo.
 */
export function lockScroll(): () => void {
  scrollLocks += 1;
  if (scrollLocks === 1) {
    const html = document.documentElement;
    const previous = { overflow: html.style.overflow, gutter: html.style.scrollbarGutter };
    // Con barra de scroll clásica (escritorio), se reserva su hueco para que la
    // página no dé un brinco lateral al bloquear y al soltar.
    const hasClassicScrollbar = window.innerWidth - html.clientWidth > 0;
    html.style.overflow = 'hidden';
    if (hasClassicScrollbar) html.style.scrollbarGutter = 'stable';
    const lenis = currentLenis();
    const wasRunning = lenis ? !lenis.isStopped : false;
    if (wasRunning) lenis?.stop();
    restoreScroll = () => {
      html.style.overflow = previous.overflow;
      html.style.scrollbarGutter = previous.gutter;
      if (wasRunning) currentLenis()?.start();
    };
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks -= 1;
    if (scrollLocks === 0) {
      restoreScroll?.();
      restoreScroll = undefined;
    }
  };
}

/**
 * `true` si `position: sticky` funciona para `element` respecto a la ventana:
 * ningún antepasado (hasta `body`) es un contenedor con scroll propio.
 * `overflow: clip` no estorba; `overflow: hidden | auto | scroll` sí.
 */
export function stickyWorks(element: Element): boolean {
  let node = element.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const blocks = (value: string) => value !== 'visible' && value !== 'clip';
    if (blocks(style.overflowX) || blocks(style.overflowY)) return false;
    node = node.parentElement;
  }
  return true;
}

/** Lleva el scroll de la ventana a `top` (px). Usa Lenis si está encendido. */
export function scrollWindowTo(top: number, smooth: boolean): void {
  const lenis = currentLenis();
  if (lenis && smooth) {
    lenis.scrollTo(top);
    return;
  }
  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
}
