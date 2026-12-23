'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { DEFAULT_MOTION_LEVEL, type MotionLevel } from '../../_contract/motion-level';
import { usePrefersReducedMotion } from '../environment';

import './motion-kit.css';

/** Lo que la plataforma entrega para que el invitado apague o prenda las animaciones. */
export interface MotionControl {
  /** `true` si las animaciones están encendidas. */
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
}

export interface MotionLevelValue {
  level: MotionLevel;
  control?: MotionControl;
}

const MotionLevelContext = createContext<MotionLevelValue | null>(null);

interface MotionLevelProviderProps {
  /** Nivel ya resuelto por la plataforma (`PieceProps.motionLevel`). */
  level: MotionLevel;
  /** Control del interruptor (`PieceProps.motionControl`). Sin él no hay interruptor. */
  control?: MotionControl;
  children: ReactNode;
}

/**
 * Contexto con el nivel de movimiento de la pieza. Todos los módulos del kit lo
 * leen cuando no reciben `level` por props.
 *
 * El nivel llega ya resuelto; aun así, si el sistema del invitado pide
 * movimiento reducido, aquí se fuerza `minimo` (doble candado).
 */
export function MotionLevelProvider({ level, control, children }: MotionLevelProviderProps) {
  const reduced = usePrefersReducedMotion();
  const effective: MotionLevel = reduced ? 'minimo' : level;
  const value = useMemo(() => ({ level: effective, control }), [effective, control]);
  return <MotionLevelContext.Provider value={value}>{children}</MotionLevelContext.Provider>;
}

/** Nivel y control del contexto. Fuera de un proveedor: `cine` y sin control. */
export function useMotionLevel(): MotionLevelValue {
  return useContext(MotionLevelContext) ?? { level: DEFAULT_MOTION_LEVEL };
}

/** El nivel que debe usar un módulo: su prop `level` si llegó; si no, el del contexto. */
export function useLevel(level?: MotionLevel): MotionLevel {
  const context = useContext(MotionLevelContext);
  return level ?? context?.level ?? DEFAULT_MOTION_LEVEL;
}

export interface MotionToggleLabels {
  /** Nombre del control, p. ej. "Animaciones". */
  label: string;
  /** Estado encendido, p. ej. "ON" o "Sí". */
  on: string;
  /** Estado apagado, p. ej. "OFF" o "No". */
  off: string;
}

interface MotionToggleProps {
  labels: MotionToggleLabels;
  className?: string;
}

/**
 * Interruptor visible "Animaciones ON/OFF". Si la plataforma no entregó
 * `control`, no se pinta.
 */
export function MotionToggle({ labels, className }: MotionToggleProps) {
  const { control } = useMotionLevel();
  if (!control) return null;
  return (
    <button
      type="button"
      className={className ? `mk-toggle ${className}` : 'mk-toggle'}
      aria-pressed={control.enabled}
      data-mk-toggle=""
      onClick={() => control.setEnabled(!control.enabled)}
    >
      <span className="mk-toggle-label">{labels.label}</span>
      <span className="mk-toggle-track" aria-hidden="true">
        <span className="mk-toggle-thumb" />
      </span>
      <span className="mk-toggle-state">{control.enabled ? labels.on : labels.off}</span>
    </button>
  );
}
