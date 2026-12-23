'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { useLiteMode, usePrefersReducedMotion } from '../environment';

import { isLowPower, resolveLevel, type HardwareHints, type MotionLevel } from './levels';

/**
 * Nivel de movimiento de la pieza y el interruptor visible "Animaciones".
 *
 * - `useMotionControl` lo usa el anfitrión de la pieza (`PieceHost`, el Estudio):
 *   junta lo que eligió el anfitrión, lo que pide el sistema del invitado, el
 *   dispositivo y el interruptor, y entrega el nivel final.
 * - `MotionLevelProvider` + `useMotionLevel` lo reparten dentro de la pieza.
 * - `MotionToggle` es el interruptor que toda colección nueva muestra.
 */

export interface MotionControl {
  /** Nivel con el que se pinta ahora mismo. */
  level: MotionLevel;
  /** Nivel que eligió el anfitrión. */
  requested: MotionLevel;
  /** Estado del interruptor "Animaciones". */
  enabled: boolean;
  /** `false` si el sistema del invitado pide menos movimiento: ahí no hay nada que encender. */
  canToggle: boolean;
  setEnabled: (enabled: boolean) => void;
}

const STORAGE_KEY = 'mk:animations';
const CHANGE_EVENT = 'mk:animations-change';

function subscribeToSwitch(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function readSwitch(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function writeSwitch(enabled: boolean) {
  try {
    if (enabled) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, 'off');
  } catch {
    // Sin almacenamiento (modo privado): el interruptor vale solo para esta visita.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const noopSubscribe = () => () => {};

function readLowPower(): boolean {
  const hints = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  const detected: HardwareHints = {
    deviceMemory: hints.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency,
    saveData: hints.connection?.saveData,
    effectiveType: hints.connection?.effectiveType,
  };
  return isLowPower(detected);
}

export interface MotionControlInput {
  requested?: MotionLevel;
  supported?: readonly MotionLevel[];
  /** Fuerza el nivel `minimo` (pruebas con `?motion=reduced`). */
  forceReduced?: boolean;
  /** Fuerza un nivel concreto sin mirar el dispositivo (Estudio, `?level=`). */
  forceLevel?: MotionLevel;
}

export function useMotionControl({
  requested = 'cine',
  supported,
  forceReduced = false,
  forceLevel,
}: MotionControlInput): MotionControl {
  const prefersReduced = usePrefersReducedMotion();
  const lite = useLiteMode();
  const lowPower = useSyncExternalStore(noopSubscribe, readLowPower, () => false);
  const enabled = useSyncExternalStore(subscribeToSwitch, readSwitch, () => true);
  const reduced = prefersReduced || forceReduced;

  const level = resolveLevel({
    requested: forceLevel ?? requested,
    supported,
    prefersReduced: reduced,
    userOff: !enabled,
    lowPower: forceLevel ? false : lite || lowPower,
  });

  const setEnabled = useCallback((next: boolean) => writeSwitch(next), []);

  return useMemo(
    () => ({ level, requested, enabled: enabled && !reduced, canToggle: !reduced, setEnabled }),
    [level, requested, enabled, reduced, setEnabled],
  );
}

const fallback: MotionControl = {
  level: 'cine',
  requested: 'cine',
  enabled: true,
  canToggle: false,
  setEnabled: () => {},
};

const MotionLevelContext = createContext<MotionControl>(fallback);

/**
 * Control de movimiento a partir de las props de una pieza. Si la plataforma no
 * mandó `motion` (pruebas, anfitriones viejos), se deduce de `reducedMotion`.
 */
export function motionFromProps(props: {
  motion?: MotionControl;
  reducedMotion: boolean;
}): MotionControl {
  if (props.motion) return props.motion;
  return props.reducedMotion ? { ...fallback, level: 'minimo', enabled: false } : fallback;
}

export function MotionLevelProvider({
  value,
  children,
}: {
  value: MotionControl;
  children: ReactNode;
}) {
  return <MotionLevelContext.Provider value={value}>{children}</MotionLevelContext.Provider>;
}

/** Control completo: nivel, interruptor y cómo cambiarlo. */
export const useMotionControlContext = () => useContext(MotionLevelContext);

/** Nivel con el que debe moverse lo que esté dentro de la pieza. */
export const useMotionLevel = (): MotionLevel => useContext(MotionLevelContext).level;

export interface MotionToggleProps {
  /** Texto visible: "Animaciones". */
  label: string;
  /** Textos de estado: "Sí" / "No". */
  on: string;
  off: string;
  className?: string;
}

/**
 * Interruptor visible "Animaciones ON/OFF". Es un botón con `aria-pressed`; el
 * diseño lo pone cada colección con la clase `mk-toggle` (o la suya).
 * Si el sistema del invitado ya pide menos movimiento, no se muestra.
 */
export function MotionToggle({ label, on, off, className }: MotionToggleProps) {
  const control = useMotionControlContext();
  if (!control.canToggle) return null;
  return (
    <button
      type="button"
      className={className ? `mk-toggle ${className}` : 'mk-toggle'}
      aria-pressed={control.enabled}
      data-motion-toggle={control.enabled ? 'on' : 'off'}
      onClick={() => control.setEnabled(!control.enabled)}
    >
      <span className="mk-toggle__label">{label}</span>
      <span className="mk-toggle__state" aria-hidden="true">
        {control.enabled ? on : off}
      </span>
      <span className="mk-sr">{control.enabled ? on : off}</span>
    </button>
  );
}
