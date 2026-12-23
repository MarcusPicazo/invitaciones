import type { MotionLevel } from '../../_contract/motion-level';

/**
 * Lo que el navegador deja saber del aparato del invitado. Todo es opcional:
 * Safari no informa memoria ni conexión.
 */
export interface HardwareHints {
  /** Memoria aproximada en GB (`navigator.deviceMemory`). */
  deviceMemory?: number;
  /** Núcleos lógicos (`navigator.hardwareConcurrency`). */
  hardwareConcurrency?: number;
  /** El invitado activó el ahorro de datos. */
  saveData?: boolean;
  /** `slow-2g`, `2g`, `3g` o `4g` (`navigator.connection.effectiveType`). */
  effectiveType?: string;
  /** El sistema pide reducir el movimiento. */
  prefersReducedMotion?: boolean;
}

/** `true` si la conexión es de las que no aguantan video ni secuencias de cuadros. */
export function isSlowConnection(effectiveType: string | undefined): boolean {
  return typeof effectiveType === 'string' && /(^|-)(2g|3g)$/.test(effectiveType);
}

/**
 * Nivel de movimiento que conviene a un aparato ("presets automáticos de
 * calidad"). Es solo una sugerencia: la plataforma la cruza con lo que eligió
 * el anfitrión usando `calmer()` y `resolveMotionLevel()` del contrato.
 *
 * - Movimiento reducido → `minimo`.
 * - Ahorro de datos, red 2G/3G, menos de 4 GB o menos de 4 núcleos → `suave`.
 * - En cualquier otro caso (o si el navegador no informa nada) → `cine`.
 */
export function suggestLevel(hints: HardwareHints): MotionLevel {
  if (hints.prefersReducedMotion) return 'minimo';
  if (hints.saveData || isSlowConnection(hints.effectiveType)) return 'suave';
  if (typeof hints.deviceMemory === 'number' && hints.deviceMemory < 4) return 'suave';
  if (typeof hints.hardwareConcurrency === 'number' && hints.hardwareConcurrency < 4) {
    return 'suave';
  }
  return 'cine';
}

interface NavigatorWithHints {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

/** Lee las pistas del navegador. En el servidor devuelve un objeto vacío. */
export function readHardwareHints(): HardwareHints {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return {};
  const hints = navigator as unknown as NavigatorWithHints;
  return {
    deviceMemory: hints.deviceMemory,
    hardwareConcurrency: hints.hardwareConcurrency,
    saveData: hints.connection?.saveData,
    effectiveType: hints.connection?.effectiveType,
    prefersReducedMotion:
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : undefined,
  };
}

/** Tope de `devicePixelRatio` para lienzos: 2 en `cine`, 1.5 en `suave`, 1 en `minimo`. */
export function maxPixelRatio(level: MotionLevel): number {
  if (level === 'cine') return 2;
  return level === 'suave' ? 1.5 : 1;
}

/** `devicePixelRatio` ya limitado para el nivel. */
export function pixelRatioFor(level: MotionLevel, devicePixelRatio: number | undefined): number {
  const ratio = typeof devicePixelRatio === 'number' && devicePixelRatio > 0 ? devicePixelRatio : 1;
  return Math.min(ratio, maxPixelRatio(level));
}

/** Ancho bajo el que una pantalla se trata como móvil para los presupuestos de canvas. */
export const MOBILE_MAX_WIDTH = 820;

/** `true` en pantallas angostas o táctiles: ahí aplican los presupuestos de móvil. */
export function isMobileViewport(width: number, coarsePointer: boolean): boolean {
  return coarsePointer || width < MOBILE_MAX_WIDTH;
}

/** Lo mismo, leído del navegador. En el servidor se asume móvil (el caso más estricto). */
export function detectMobile(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return isMobileViewport(window.innerWidth, window.matchMedia('(pointer: coarse)').matches);
}
