'use client';

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

import { onTick } from './clock';
import {
  advanceHold,
  CONFIRM_CUES,
  HOLD_MS,
  holdComplete,
  tearOutcome,
  tearProgress,
  type ConfirmVariant,
} from './confirm.logic';
import type { CueName } from './cues.logic';
import type { MotionLevel } from './levels';
import { useMotionLevel } from './MotionLevel';

import './Confirm.css';

/**
 * Confirm · rituales de confirmación de asistencia, intercambiables.
 *
 * Cómo se usa desde una colección: `ConfirmRitual` sustituye al botón de enviar
 * del formulario. El formulario (pases, dieta, mensaje) lo sigue manejando
 * `useRsvpForm`; aquí solo vive el gesto.
 *
 * ```tsx
 * const form = useRsvpForm(guest, rsvp);
 * const { playCue } = useSound();
 * <ConfirmRitual
 *   variant="stamp"
 *   labels={{ prompt: t('confirm.stamp'), tap: t('confirm.tap'), done: t('confirm.done') }}
 *   disabled={!form.canSubmit}
 *   done={form.status === 'done'}
 *   onConfirm={() => void form.submit()}
 *   onCue={playCue}
 * >
 *   <Monogram />
 * </ConfirmRitual>
 * ```
 *
 * - `hold`: mantener presionado ~1.4 s (remolino de color y anillo que se llena).
 * - `stamp`: un sello (el contenido, p. ej. el monograma) cae y se imprime.
 * - `tear`: un boleto que se rasga por la línea punteada, arrastrando o tocando.
 * - `star`: una estrella que se enciende.
 *
 * Todos confirman también con Enter o Espacio y con el botón visible "Confirmar
 * con un toque". Si `done` ya llega en `true` (el invitado había confirmado), se
 * pinta confirmado sin repetir la animación. Si el envío falla (`disabled`
 * vuelve a `false` sin `done`), el ritual se rearma solo.
 *
 * Niveles: en `suave` las animaciones duran menos y el remolino no gira; en
 * `minimo` es un botón normal con un fundido al estado confirmado.
 */
export interface ConfirmLabels {
  /** Instrucción del ritual: "Mantén presionado para confirmar". */
  prompt: string;
  /** Solo `hold`, mientras se presiona: "No sueltes…". */
  holding?: string;
  /** Alternativa de un toque: "Confirmar con un toque". */
  tap: string;
  /** Estado final: "Confirmado". */
  done: string;
}

export interface ConfirmRitualProps {
  variant: ConfirmVariant;
  labels: ConfirmLabels;
  onConfirm: () => void;
  /** No se puede confirmar todavía (falta elegir sí o no, se está enviando…). */
  disabled?: boolean;
  /** La asistencia ya está confirmada. Sin esta prop, el ritual recuerda solo su estado. */
  done?: boolean;
  /** Para conectar `useSound().playCue`. */
  onCue?: (name: CueName) => void;
  /** Motivo del ritual: el monograma del sello, el texto del boleto, el icono del botón. */
  children?: ReactNode;
  /** Solo `tear`: contenido del talón. */
  stub?: ReactNode;
  /** Solo `hold`: milisegundos que hay que mantener presionado. */
  holdMs?: number;
  className?: string;
  /** Fuerza el nivel en lugar de leerlo del contexto. */
  level?: MotionLevel;
}

const STAR_PATH =
  'M50 6 61.8 36.6 94.5 38.4 69 59.1 77.6 90.8 50 73 22.4 90.8 31 59.1 5.5 38.4 38.2 36.6Z';

function Check({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ConfirmRitual({
  variant,
  labels,
  onConfirm,
  disabled = false,
  done,
  onCue,
  children,
  stub,
  holdMs = HOLD_MS,
  className,
  level: forcedLevel,
}: ConfirmRitualProps) {
  const contextLevel = useMotionLevel();
  const level = forcedLevel ?? contextLevel;
  const plain = level === 'minimo';

  /** El ritual se hizo en esta visita: el estado confirmado entra con animación. */
  const [played, setPlayed] = useState(false);
  /** Gesto en curso: dedo presionando (`hold`) o arrastrando el talón (`tear`). */
  const [busy, setBusy] = useState(false);

  // Si el envío falla (se desbloquea sin quedar confirmado) o el invitado pide
  // cambiar su respuesta (`done` vuelve a `false`), el ritual se rearma.
  const [seen, setSeen] = useState({ disabled, done });
  if (seen.disabled !== disabled || seen.done !== done) {
    setSeen({ disabled, done });
    const sendFailed = seen.disabled && !disabled && done === false;
    const reopened = seen.done === true && done === false;
    if (played && (sendFailed || reopened)) setPlayed(false);
  }

  const confirmed = done === true || played;
  const locked = disabled || confirmed;

  const rootRef = useRef<HTMLDivElement>(null);
  const ritualRef = useRef<HTMLButtonElement>(null);
  const cueTimer = useRef<number | undefined>(undefined);
  const hold = useRef<{ progress: number; pressing: boolean; stop?: () => void }>({
    progress: 0,
    pressing: false,
  });
  const tear = useRef({ active: false, moved: false, x: 0, y: 0, width: 1, progress: 0 });
  /** El clic que sigue a un arrastre no debe contar como "toque". */
  const skipClick = useRef(false);

  const stopHold = () => {
    hold.current.stop?.();
    hold.current = { progress: 0, pressing: false };
    rootRef.current?.style.removeProperty('--mk-hold');
  };

  useEffect(
    () => () => {
      window.clearTimeout(cueTimer.current);
      // Al desmontar no debe quedar ninguna suscripción al reloj.
      hold.current.stop?.();
    },
    [],
  );

  const complete = () => {
    if (locked) return;
    stopHold();
    rootRef.current?.style.removeProperty('--mk-tear');
    tear.current.active = false;
    setBusy(false);
    setPlayed(true);
    const cue = CONFIRM_CUES[variant];
    if (onCue) {
      window.clearTimeout(cueTimer.current);
      if (cue.doneDelayMs > 0 && !plain) {
        cueTimer.current = window.setTimeout(() => onCue(cue.done), cue.doneDelayMs);
      } else {
        onCue(cue.done);
      }
    }
    onConfirm();
  };

  /** Alternativa de un toque: confirma y deja el foco en el ritual, que no desaparece. */
  const completeByTap = () => {
    if (locked) return;
    ritualRef.current?.focus({ preventScroll: true });
    complete();
  };

  // ── hold ──
  const startHold = () => {
    if (locked || hold.current.pressing) return;
    hold.current.pressing = true;
    setBusy(true);
    const start = CONFIRM_CUES.hold.start;
    if (start) onCue?.(start);
    if (hold.current.stop) return;
    hold.current.stop = onTick((_time, deltaMs) => {
      const state = hold.current;
      state.progress = advanceHold(state.progress, deltaMs, state.pressing, holdMs);
      rootRef.current?.style.setProperty('--mk-hold', state.progress.toFixed(4));
      if (holdComplete(state.progress)) {
        complete();
      } else if (state.progress <= 0 && !state.pressing) {
        stopHold();
      }
    });
  };

  const releaseHold = () => {
    if (!hold.current.pressing) return;
    hold.current.pressing = false;
    setBusy(false);
  };

  // ── tear ──
  const startTear = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (locked) return;
    const width = event.currentTarget.getBoundingClientRect().width;
    tear.current = {
      active: true,
      moved: false,
      x: event.clientX,
      y: event.clientY,
      width,
      progress: 0,
    };
    skipClick.current = false;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const moveTear = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const state = tear.current;
    if (!state.active) return;
    state.progress = tearProgress(event.clientX - state.x, event.clientY - state.y, state.width);
    if (!state.moved && state.progress > 0.04) {
      state.moved = true;
      skipClick.current = true;
      setBusy(true);
    }
    if (state.moved) {
      rootRef.current?.style.setProperty('--mk-tear', state.progress.toFixed(4));
    }
  };

  const endTear = () => {
    const state = tear.current;
    if (!state.active) return;
    state.active = false;
    if (!state.moved) return;
    if (tearOutcome(state.progress) === 'tear') {
      complete();
      return;
    }
    // No llegó al umbral: el talón vuelve a su lugar (transición CSS).
    rootRef.current?.style.removeProperty('--mk-tear');
    setBusy(false);
  };

  const onRitualClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (skipClick.current) {
      skipClick.current = false;
      return;
    }
    // En `hold`, un clic de puntero no basta (hay que mantener); Enter y Espacio sí.
    if (variant === 'hold' && event.detail !== 0) return;
    complete();
  };

  const rootClass = className ? `mk-confirm ${className}` : 'mk-confirm';
  const state = confirmed ? 'done' : busy ? 'active' : 'idle';

  if (plain) {
    return (
      <div ref={rootRef} className={rootClass} data-variant="plain" data-state={state}>
        <button
          ref={ritualRef}
          type="button"
          className="mk-confirm__plain"
          disabled={disabled && !confirmed}
          aria-disabled={confirmed || undefined}
          onClick={complete}
        >
          <span className="mk-confirm__plain-label" aria-hidden={confirmed}>
            {labels.tap}
          </span>
          <span className="mk-confirm__plain-done" aria-hidden={!confirmed}>
            <Check className="mk-confirm__check" />
            {labels.done}
          </span>
        </button>
        <span className="mk-sr" role="status">
          {confirmed ? labels.done : ''}
        </span>
      </div>
    );
  }

  const caption = confirmed
    ? labels.done
    : busy && variant === 'hold' && labels.holding
      ? labels.holding
      : labels.prompt;

  return (
    <div
      ref={rootRef}
      className={rootClass}
      data-variant={variant}
      data-state={state}
      data-animate={played}
      data-level={level}
    >
      <button
        ref={ritualRef}
        type="button"
        className={`mk-confirm__ritual mk-confirm__${variant}`}
        aria-label={labels.prompt}
        disabled={disabled && !confirmed}
        aria-disabled={confirmed || undefined}
        onClick={onRitualClick}
        onContextMenu={variant === 'hold' ? (event) => event.preventDefault() : undefined}
        onPointerDown={
          variant === 'hold'
            ? (event) => {
                if (event.button === 0) startHold();
              }
            : variant === 'tear'
              ? startTear
              : undefined
        }
        onPointerMove={variant === 'tear' ? moveTear : undefined}
        onPointerUp={variant === 'hold' ? releaseHold : variant === 'tear' ? endTear : undefined}
        onPointerCancel={
          variant === 'hold' ? releaseHold : variant === 'tear' ? endTear : undefined
        }
        onPointerLeave={variant === 'hold' ? releaseHold : undefined}
        onBlur={variant === 'hold' ? releaseHold : undefined}
      >
        {variant === 'hold' ? (
          <>
            <span className="mk-confirm__swirl" aria-hidden="true" />
            <span className="mk-confirm__ring" aria-hidden="true" />
            <span className="mk-confirm__core" aria-hidden="true">
              <span className="mk-confirm__motif">{children}</span>
              <Check className="mk-confirm__check" />
            </span>
          </>
        ) : null}
        {variant === 'stamp' ? (
          <>
            <span className="mk-confirm__target" aria-hidden="true">
              <span className="mk-confirm__motif">{children}</span>
            </span>
            <span className="mk-confirm__splash" aria-hidden="true" />
            <span className="mk-confirm__seal" aria-hidden="true">
              <span className="mk-confirm__motif">
                {children ?? <Check className="mk-confirm__check" />}
              </span>
            </span>
          </>
        ) : null}
        {variant === 'tear' ? (
          <>
            <span className="mk-confirm__ticket-body" aria-hidden="true">
              <span className="mk-confirm__motif">{children}</span>
              <Check className="mk-confirm__check" />
            </span>
            <span className="mk-confirm__ticket-stub" aria-hidden="true">
              {stub ?? (
                <svg className="mk-confirm__stub-mark" viewBox="0 0 100 100" focusable="false">
                  <path d={STAR_PATH} />
                </svg>
              )}
            </span>
          </>
        ) : null}
        {variant === 'star' ? (
          <>
            <span className="mk-confirm__halo" aria-hidden="true" />
            <span className="mk-confirm__rays" aria-hidden="true" />
            <svg
              className="mk-confirm__star-shape"
              viewBox="0 0 100 100"
              aria-hidden="true"
              focusable="false"
            >
              <path className="mk-confirm__star-fill" d={STAR_PATH} />
              <path className="mk-confirm__star-line" d={STAR_PATH} />
            </svg>
          </>
        ) : null}
      </button>
      <p className="mk-confirm__caption">{caption}</p>
      {/* Al confirmar se oculta sin quitarse: lo de abajo no da un brinco. */}
      <button
        type="button"
        className="mk-confirm__tap"
        disabled={disabled || confirmed}
        data-hidden={confirmed}
        onClick={completeByTap}
      >
        {labels.tap}
      </button>
      <span className="mk-sr" role="status">
        {confirmed ? labels.done : ''}
      </span>
    </div>
  );
}
