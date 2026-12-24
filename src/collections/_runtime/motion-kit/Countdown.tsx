'use client';

import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from 'react';

import type { CountdownParts } from '@/lib/datetime/zoned';

import { useCountdown } from '../countdown';

import { onTick } from './clock';
import {
  COUNTDOWN_UNITS,
  countdownGroups,
  countdownLine,
  defaultChange,
  describeCountdown,
  hasScenery,
  SCRAMBLE_MS,
  SCRAMBLE_STEP_MS,
  scrambleGlyph,
  spokenCountdown,
  unitLabel,
  type CountdownLabels,
  type CountdownSkin,
  type CountdownUnit,
  type DigitChange,
  type SpokenCountdown,
} from './countdown.logic';
import { cx, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';

import './Countdown.css';

/**
 * `Countdown` · la cuenta regresiva como escena, no como cajitas.
 *
 * ```tsx
 * <Countdown
 *   target={eventStartMs}
 *   skin="constellation"
 *   labels={{ days: t('days'), hours: t('hours'), minutes: t('minutes'), seconds: t('seconds'), done: t('today') }}
 *   describe={(spoken) => t('countdown.spoken', spoken)}
 * />
 * ```
 *
 * - `skin`: `constellation` (aro de estrellas y tres estrellas que marcan el
 *   tiempo), `sand` (reloj de arena), `petals` (flor que pierde pétalos),
 *   `neon` (tubos), `pages` (hojas que pasan) y `flip` (tablero de paletas).
 *   El adorno de las tres primeras es un SVG pequeño que se carga aparte.
 * - Los dígitos cambian con `flip` (hojas) o `scramble` (bailan hasta
 *   asentarse); cada piel trae el suyo y `change` lo fuerza.
 * - La primera unidad es la protagonista (gigante); las demás van en una línea.
 * - **Accesible:** hay un solo texto para lectores de pantalla (`aria-live`
 *   educado) que cambia cada hora, cada diez minutos el último día y cada
 *   minuto la última hora; nunca cada segundo. Los dígitos van con `aria-hidden`.
 * - Usa `useCountdown`: en el servidor y en el primer pintado muestra guiones
 *   del mismo ancho (sin salto al llegar la hora del invitado).
 * - `minimo`: una sola línea de texto ("12 días · 4 horas · 32 minutos").
 * - Fuera de pantalla los dígitos se actualizan sin animarse.
 */

export type { CountdownLabels, CountdownSkin, CountdownUnit, DigitChange } from './countdown.logic';
export { COUNTDOWN_SKINS } from './countdown.logic';

export interface CountdownProps {
  /** El instante del evento: milisegundos desde 1970 o un `Date`. */
  target: number | Date;
  skin?: CountdownSkin;
  /** Cómo cambian los dígitos. Por defecto, el de la piel. */
  change?: DigitChange;
  /** Unidades que se muestran, en orden. La primera es la protagonista. */
  units?: readonly CountdownUnit[];
  labels: CountdownLabels;
  /** Frase completa para lectores de pantalla, si la colección quiere redactarla. */
  describe?: (spoken: SpokenCountdown) => string;
  as?: 'div' | 'section';
  level?: MotionLevel;
  className?: string;
}

export interface CountdownSceneryProps {
  parts: CountdownParts | null;
}

const SCENERY: Partial<Record<CountdownSkin, ComponentType<CountdownSceneryProps>>> = {
  constellation: lazy(() => import('./countdown-skins/Constellation')),
  sand: lazy(() => import('./countdown-skins/Sand')),
  petals: lazy(() => import('./countdown-skins/Petals')),
};

interface DigitProps {
  char: string;
  change: DigitChange;
  animate: boolean;
  slot: number;
}

function Digit({ char, change, animate, slot }: DigitProps) {
  const [pair, setPair] = useState({ now: char, was: char });
  if (pair.now !== char) setPair({ now: char, was: pair.now });
  const faceRef = useRef<HTMLSpanElement>(null);
  const changed = pair.was !== pair.now;

  useEffect(() => {
    const face = faceRef.current;
    if (!face) return;
    // Si un baile quedó a medias, el dígito termina en su valor.
    if (face.textContent !== pair.now) face.textContent = pair.now;
    if (change !== 'scramble' || !animate || pair.was === pair.now) return;
    let elapsed = 0;
    let frame = -1;
    let stop = () => {};
    stop = onTick((_time, deltaMs) => {
      elapsed += Math.min(deltaMs, 100);
      if (elapsed >= SCRAMBLE_MS) {
        face.textContent = pair.now;
        stop();
        return;
      }
      const next = Math.floor(elapsed / SCRAMBLE_STEP_MS);
      if (next !== frame) {
        frame = next;
        face.textContent = scrambleGlyph(next, slot);
      }
    });
    return () => stop();
  }, [pair, change, animate, slot]);

  return (
    <span className="mk-countdown__digit">
      <span ref={faceRef} className="mk-countdown__face">
        {pair.now}
      </span>
      {change === 'flip' && animate && changed ? (
        <span key={pair.now} className="mk-countdown__leaves">
          <span className="mk-countdown__leaf mk-countdown__leaf--was-bottom">{pair.was}</span>
          <span className="mk-countdown__leaf mk-countdown__leaf--was-top">{pair.was}</span>
          <span className="mk-countdown__leaf mk-countdown__leaf--now-bottom">{pair.now}</span>
        </span>
      ) : null}
    </span>
  );
}

export function Countdown({
  target,
  skin = 'flip',
  change,
  units = COUNTDOWN_UNITS,
  labels,
  describe,
  as = 'div',
  level: forcedLevel,
  className,
}: CountdownProps) {
  const level = useLevel(forcedLevel);
  const moves = allows.movement(level);
  const parts = useCountdown(typeof target === 'number' ? target : target.getTime());
  const rootRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const Tag = as as 'div';

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !moves) return;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (entry) setOnScreen(entry.isIntersecting);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [moves]);

  const spoken = parts ? spokenCountdown(parts) : null;
  const sentence = spoken ? (describe?.(spoken) ?? describeCountdown(spoken, labels)) : '';
  const groups = countdownGroups(parts, units);
  const effect = change ?? defaultChange(skin);
  const Scenery = moves && hasScenery(skin) ? SCENERY[skin] : undefined;
  const animate = moves && onScreen;

  return (
    <Tag
      ref={rootRef}
      className={cx('mk-countdown', className)}
      data-level={level}
      data-skin={skin}
      data-change={effect}
      data-done={parts?.done ? '' : undefined}
      data-paused={moves && !onScreen ? '' : undefined}
    >
      <p className="mk-countdown__sr" aria-live="polite" aria-atomic="true">
        {sentence}
      </p>
      {!moves ? (
        <p className="mk-countdown__line" aria-hidden="true">
          {parts ? countdownLine(parts, labels, units) : '\u00a0'}
        </p>
      ) : (
        <div className="mk-countdown__scene" aria-hidden="true">
          {Scenery ? (
            <div className="mk-countdown__scenery">
              <Suspense fallback={null}>
                <Scenery parts={parts} />
              </Suspense>
            </div>
          ) : null}
          <div className="mk-countdown__groups">
            {groups.map((group, index) => (
              <div
                key={group.unit}
                className="mk-countdown__group"
                data-unit={group.unit}
                data-lead={index === 0 ? '' : undefined}
                style={{ '--mk-cd-digits': group.digits.length } as CSSProperties}
              >
                <span className="mk-countdown__digits">
                  {Array.from(group.digits, (char, position) => (
                    <Digit
                      // Se cuenta desde la derecha: al pasar de 99 a 100 días no se remonta nada.
                      key={group.digits.length - position}
                      char={char}
                      change={effect}
                      animate={animate}
                      slot={index * 4 + position}
                    />
                  ))}
                </span>
                <span className="mk-countdown__label">
                  {unitLabel(labels[group.unit], Math.max(0, group.value))}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Tag>
  );
}
