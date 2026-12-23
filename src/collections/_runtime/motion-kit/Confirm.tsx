'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { createHoldTimer, holdDuration, tearProgress, type ConfirmRitual } from './confirm.logic';
import { useLevel } from './MotionLevel';

import './motion-kit.css';

export interface ConfirmLabels {
  /** Texto del botón, p. ej. "Confirmar asistencia". */
  action: string;
  /** Instrucción del gesto, p. ej. "Mantén presionado" o "Rasga el boleto". */
  hint?: string;
  /** Alternativa de un toque (solo se muestra en `hold`), p. ej. "Confirmar con un toque". */
  quick: string;
  /** Lo que se anuncia y se muestra al confirmar, p. ej. "¡Confirmado!". */
  done: string;
}

interface ConfirmProps {
  ritual: ConfirmRitual;
  labels: ConfirmLabels;
  /** Se llama una sola vez, al completar el gesto (o su alternativa). */
  onConfirm: () => void;
  /** Estado controlado: `true` lo muestra ya confirmado (p. ej. al volver a la página). */
  confirmed?: boolean;
  disabled?: boolean;
  /** Milisegundos de "mantener presionado". Por defecto 1400. */
  holdMs?: number;
  /** Arte del centro: monograma del sello, estrella, texto del boleto. Decorativo. */
  children?: ReactNode;
  level?: MotionLevel;
  className?: string;
}

/**
 * Ritual de confirmación de asistencia. Cuatro gestos intercambiables:
 *
 * - `hold`: mantener presionado mientras se llena un anillo de color.
 * - `stamp`: un sello que se imprime.
 * - `ticket`: un boleto que se rasga (arrastrando el talón o con un toque).
 * - `star`: una estrella que se enciende.
 *
 * Todos son un `<button>` real: con teclado (Enter o Espacio) confirman de
 * inmediato, y `hold` ofrece además un botón de un toque. La confirmación
 * nunca depende de que la animación corra; en `minimo` todos son de un toque.
 */
export function Confirm({
  ritual,
  labels,
  onConfirm,
  confirmed,
  disabled = false,
  holdMs = 1400,
  children,
  level: levelProp,
  className,
}: ConfirmProps) {
  const level = useLevel(levelProp);
  const hintId = useId();
  const [doneState, setDoneState] = useState(false);
  const [holding, setHolding] = useState(false);
  const [tear, setTear] = useState(0);
  const done = confirmed ?? doneState;
  const holdFor = holdDuration(level, holdMs);
  const needsHold = ritual === 'hold' && holdFor > 0;

  const fired = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const hold = useRef(createHoldTimer(holdFor));
  const drag = useRef<{ startX: number; width: number; moved: boolean } | null>(null);

  useEffect(() => {
    hold.current = createHoldTimer(holdFor);
    return () => window.clearTimeout(timer.current);
  }, [holdFor]);

  const confirm = () => {
    if (fired.current || done || disabled) return;
    fired.current = true;
    window.clearTimeout(timer.current);
    setHolding(false);
    setTear(0);
    setDoneState(true);
    onConfirm();
  };

  const releaseHold = (now: number) => {
    if (!hold.current.isPressed()) return;
    window.clearTimeout(timer.current);
    if (hold.current.release(now)) confirm();
    setHolding(false);
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (done || disabled || event.button !== 0) return;
    if (needsHold) {
      hold.current.press(event.timeStamp);
      setHolding(true);
      timer.current = window.setTimeout(confirm, holdFor);
    } else if (ritual === 'ticket' && level !== 'minimo') {
      drag.current = {
        startX: event.clientX,
        width: event.currentTarget.getBoundingClientRect().width,
        moved: false,
      };
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const state = drag.current;
    if (!state) return;
    const dx = event.clientX - state.startX;
    if (Math.abs(dx) > 6) state.moved = true;
    const progress = tearProgress(dx, state.width);
    setTear(progress);
    if (progress >= 1) {
      drag.current = null;
      confirm();
    }
  };

  const onPointerEnd = (event: PointerEvent<HTMLButtonElement>) => {
    releaseHold(event.timeStamp);
    if (drag.current) setTear(0);
  };

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    const dragged = drag.current?.moved ?? false;
    drag.current = null;
    // `detail === 0`: el clic vino del teclado o de un lector de pantalla.
    if (needsHold && event.detail !== 0) return;
    if (dragged) return;
    confirm();
  };

  const state = done ? 'done' : holding ? 'holding' : 'idle';
  const style = { '--mk-hold-ms': `${holdFor}ms`, '--mk-tear': tear } as CSSProperties;

  return (
    <div
      className={className ? `mk-confirm ${className}` : 'mk-confirm'}
      data-mk-level={level}
      data-ritual={ritual}
      data-state={state}
      style={style}
    >
      <button
        type="button"
        className="mk-confirm-main"
        aria-pressed={done}
        aria-describedby={labels.hint && !done ? hintId : undefined}
        disabled={disabled}
        data-mk-confirm=""
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerLeave={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClick={onClick}
        onContextMenu={needsHold ? (event) => event.preventDefault() : undefined}
      >
        <span className="mk-confirm-art" aria-hidden="true">
          <span className="mk-confirm-fx" />
          {children}
        </span>
        <span className="mk-confirm-label">{done ? labels.done : labels.action}</span>
      </button>
      {labels.hint && !done ? (
        <p id={hintId} className="mk-confirm-hint">
          {labels.hint}
        </p>
      ) : null}
      {needsHold && !done ? (
        <button
          type="button"
          className="mk-btn mk-btn-quiet mk-confirm-quick"
          disabled={disabled}
          data-mk-confirm-quick=""
          onClick={confirm}
        >
          {labels.quick}
        </button>
      ) : null}
      <span className="mk-sr" role="status">
        {done ? labels.done : ''}
      </span>
    </div>
  );
}
