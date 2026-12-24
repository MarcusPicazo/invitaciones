'use client';

import { useLayoutEffect, useRef, useState } from 'react';

import { measureFlip, playFlip, type FlipRects } from '@/lib/site/flip';

import { useSiteMotionLevel } from '../SiteMotion';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/**
 * Preguntas frecuentes en acordeón.
 *
 * - Accesible: cada pregunta es un `button` con `aria-expanded` y
 *   `aria-controls`; la respuesta es una región con nombre.
 * - La respuesta se descubre con `clip-path` y las preguntas de abajo viajan a
 *   su lugar con FLIP (solo `transform`): nada anima la altura.
 * - Sin JavaScript todas las respuestas se leen (`NoScriptStyle` las abre).
 *
 * El contenedor que lleve `data-flip-root` marca hasta dónde se acomoda lo de
 * abajo (lo que tenga `data-flip`).
 */
export function Faq({ items }: { items: readonly FaqItem[] }) {
  const level = useSiteMotionLevel();
  const rootRef = useRef<HTMLDivElement>(null);
  const before = useRef<FlipRects | null>(null);
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);

  const scope = () => rootRef.current?.closest('[data-flip-root]') ?? rootRef.current;

  useLayoutEffect(() => {
    if (!before.current) return;
    playFlip(scope(), before.current, { reduced: level === 'minimo', duration: 480 });
    before.current = null;
  }, [open, level]);

  return (
    <div ref={rootRef} className="st-faq">
      {items.map((item) => {
        const isOpen = item.id === open;
        return (
          <div
            key={item.id}
            className="st-faq__item"
            data-flip={`faq-${item.id}`}
            data-open={isOpen || undefined}
          >
            <h3 className="st-faq__pregunta">
              <button
                type="button"
                id={`faq-q-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={`faq-a-${item.id}`}
                onClick={() => {
                  before.current = measureFlip(scope());
                  setOpen(isOpen ? null : item.id);
                }}
              >
                <span>{item.question}</span>
                <span className="st-faq__mas" aria-hidden="true" />
              </button>
            </h3>
            <div
              id={`faq-a-${item.id}`}
              role="region"
              aria-labelledby={`faq-q-${item.id}`}
              className="st-faq__respuesta"
            >
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
