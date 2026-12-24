'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

import { filterCards, stylesFor } from '@/lib/site/catalog';
import { measureFlip, playFlip, type FlipRects } from '@/lib/site/flip';

import { setLiveAccent } from '../LiveAccent';
import { useSiteMotionLevel } from '../SiteMotion';

import { CatalogCard, type CatalogCardData } from './CatalogCard';

export interface CatalogOption {
  id: string;
  label: string;
}

interface CatalogGridProps {
  cards: readonly CatalogCardData[];
  events: readonly CatalogOption[];
  styles: readonly CatalogOption[];
  labels: {
    /** Nombre accesible de cada grupo de chips. */
    eventGroup: string;
    styleGroup: string;
    /** Rótulo visible, en mono. */
    eventKicker: string;
    styleKicker: string;
    allEvents: string;
    allStyles: string;
    empty: string;
    clear: string;
    /** "3 of 12 collections": una frase por cada cantidad posible, de 0 al total. */
    counts: readonly string[];
  };
}

/**
 * Catálogo: chips de filtro (evento y estilo) y las tarjetas.
 *
 * Filtrar no hace aparecer y desaparecer la grilla: las tarjetas que se quedan
 * viajan a su lugar nuevo con FLIP (solo `transform`; chips de Dropbox Brand
 * Guidelines) y las que entran suben un poco. Con las animaciones apagadas, el
 * cambio es un fundido de 200 ms.
 */
export function CatalogGrid({ cards, events, styles, labels }: CatalogGridProps) {
  const level = useSiteMotionLevel();
  const listRef = useRef<HTMLUListElement>(null);
  const before = useRef<FlipRects | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [style, setStyle] = useState<string | null>(null);

  const styleOrder = styles.map((option) => option.id);
  const available = stylesFor(cards, type, styleOrder);
  const visible = filterCards(cards, type, style);

  const change = (nextType: string | null, nextStyle: string | null) => {
    before.current = measureFlip(listRef.current);
    // Un estilo que no existe para ese evento se suelta solo.
    const kept =
      nextStyle && stylesFor(cards, nextType, styleOrder).includes(nextStyle) ? nextStyle : null;
    setType(nextType);
    setStyle(kept);
  };

  useLayoutEffect(() => {
    if (!before.current) return;
    playFlip(listRef.current, before.current, { reduced: level === 'minimo' });
    before.current = null;
  }, [type, style, level]);

  // Al salir del catálogo, el sitio vuelve al oro de la marca.
  useEffect(() => () => setLiveAccent(null), []);

  return (
    <div className="st-cat__cuerpo">
      <div className="st-filtros">
        <div className="st-filtros__fila">
          <p className="voz-mono st-filtros__rotulo" aria-hidden="true">
            {labels.eventKicker}
          </p>
          <div role="group" aria-label={labels.eventGroup} className="st-chips">
            <Chip active={type === null} index={0} onPick={() => change(null, style)}>
              {labels.allEvents}
            </Chip>
            {events.map((option, index) => (
              <Chip
                key={option.id}
                active={type === option.id}
                index={index + 1}
                onPick={() => change(option.id, style)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>
        <div className="st-filtros__fila">
          <p className="voz-mono st-filtros__rotulo" aria-hidden="true">
            {labels.styleKicker}
          </p>
          <div role="group" aria-label={labels.styleGroup} className="st-chips">
            <Chip active={style === null} index={2} onPick={() => change(type, null)}>
              {labels.allStyles}
            </Chip>
            {styles
              .filter((option) => available.includes(option.id))
              .map((option, index) => (
                <Chip
                  key={option.id}
                  active={style === option.id}
                  index={index + 3}
                  onPick={() => change(type, style === option.id ? null : option.id)}
                >
                  {option.label}
                </Chip>
              ))}
          </div>
        </div>
        <p className="voz-mono st-filtros__cuenta" role="status">
          {labels.counts[visible.length]}
        </p>
      </div>

      {visible.length > 0 ? (
        <ul ref={listRef} className="st-cat__grid">
          {visible.map((card) => (
            <CatalogCard key={card.slug} card={card} priority={card.slug === cards[0]?.slug} />
          ))}
        </ul>
      ) : (
        <div className="st-cat__vacio">
          <p>{labels.empty}</p>
          <button type="button" className="st-chip" onClick={() => change(null, null)}>
            {labels.clear}
          </button>
        </div>
      )}
    </div>
  );
}

function Chip({
  active,
  index,
  onPick,
  children,
}: {
  active: boolean;
  /** Turno de entrada. */
  index: number;
  onPick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="st-chip"
      aria-pressed={active}
      style={{ '--i': index } as CSSProperties}
      onClick={onPick}
    >
      {children}
    </button>
  );
}
