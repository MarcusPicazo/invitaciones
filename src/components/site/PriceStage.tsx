'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { onTick } from '@/collections/_runtime/motion-kit/clock';

import { playSiteCue } from './site-sound';
import { useSiteMotionLevel } from './SiteMotion';

/**
 * Isla interactiva de `PriceScene`: el numeral gigante y el conmutador de
 * moneda. Los precios llegan ya con formato desde el servidor.
 *
 * - El numeral llega por *scramble* (Igloo): las cifras giran y se asientan de
 *   izquierda a derecha al entrar en pantalla y al cambiar de moneda. Lo que
 *   gira es adorno (`aria-hidden`); el precio real se anuncia en la región
 *   `aria-live`.
 * - Con las animaciones apagadas el cambio es directo.
 */
export interface PriceStageOption {
  /** `usd` | `mxn`. */
  id: string;
  /** "USD". */
  code: string;
  /** "US dollars (USD)". */
  name: string;
  /** Precio vigente con formato: "$59". */
  price: string;
  /** "Regular price: $79" (con el monto tachado) o `null` si no hay descuento. */
  regular: ReactNode;
  /** Frase completa para lectores de pantalla: "$59 USD, one payment per event". */
  status: string;
}

interface PriceStageProps {
  options: readonly PriceStageOption[];
  defaultId: string;
  labels: { currency: string; perEvent: string };
}

const SCRAMBLE_MS = 900;
const DIGIT = /\d/;

export function PriceStage({ options, defaultId, labels }: PriceStageProps) {
  const level = useSiteMotionLevel();
  const [activeId, setActiveId] = useState(defaultId);
  const [announce, setAnnounce] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const numeralRef = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const active = options.find((option) => option.id === activeId) ?? options[0];
  const price = active?.price ?? '';

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Las cifras giran hasta asentarse en el precio.
  useEffect(() => {
    const element = numeralRef.current;
    if (!element || !seen || level === 'minimo') return;
    const chars = Array.from(price);
    const digits = chars.filter((char) => DIGIT.test(char)).length;
    let elapsed = 0;
    let lastSwap = -100;
    const stop = onTick((_, deltaMs) => {
      elapsed += deltaMs;
      if (elapsed >= SCRAMBLE_MS) {
        element.textContent = price;
        stop();
        return;
      }
      // Cambia de cifras unas 18 veces por segundo, no en cada cuadro.
      if (elapsed - lastSwap < 55) return;
      lastSwap = elapsed;
      let position = 0;
      element.textContent = chars
        .map((char) => {
          if (!DIGIT.test(char)) return char;
          const settleAt = SCRAMBLE_MS * (0.45 + (0.55 * (position + 1)) / digits);
          position += 1;
          return elapsed >= settleAt ? char : String(Math.floor(Math.random() * 10));
        })
        .join('');
    });
    return () => {
      stop();
      element.textContent = price;
    };
  }, [price, seen, level]);

  if (!active) return null;

  return (
    <div ref={rootRef} className="st-precio__escena">
      <p className="st-precio__linea">
        <span ref={numeralRef} className="st-precio__numeral voz-serif" aria-hidden="true">
          {price}
        </span>
        <span className="st-precio__unidad voz-mono" aria-hidden="true">
          {active.code} · {labels.perEvent}
        </span>
        <span className="sr-only" role="status" aria-live="polite">
          {/* Solo se anuncia cuando la persona cambia de moneda; antes es texto normal. */}
          {announce ? active.status : ''}
        </span>
        {announce ? null : <span className="sr-only">{active.status}</span>}
      </p>
      {active.regular ? <p className="st-precio__normal">{active.regular}</p> : null}

      <div className="st-conmuta" role="group" aria-label={labels.currency}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="st-conmuta__opcion voz-mono"
            aria-pressed={option.id === active.id}
            data-currency={option.id}
            onClick={() => {
              setAnnounce(true);
              setActiveId(option.id);
              playSiteCue('tap');
            }}
          >
            {option.code}
            <span className="sr-only"> · {option.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
