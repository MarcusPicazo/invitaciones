'use client';

import { useEffect, useRef, useState, ViewTransition, type CSSProperties } from 'react';

import { Link } from '@/i18n/navigation';
import { demoSrc, type SitePalette } from '@/lib/site/catalog';

import { setLiveAccent } from '../LiveAccent';
import { LivePhone, type LivePhonePoster } from '../LivePhone';
import { useSiteMotionLevel } from '../SiteMotion';

/** Lo que el servidor manda de cada colección: ya traducido y resuelto. */
export interface CatalogCardData {
  slug: string;
  /** "01", "02"… */
  index: string;
  name: string;
  tagline: string;
  /** "Wedding", "Quinceañera · Sweet 16". */
  typesLine: string;
  /** "With your photos", "With video", "Pure illustration". */
  mediaLabel: string;
  types: readonly string[];
  styles: readonly string[];
  /** Dirección de la demo de la invitación, sin parámetros. */
  demo: string;
  frameTitle: string;
  poster?: LivePhonePoster;
  /** Paletas, con la de la colección primero. */
  palettes: readonly SitePalette[];
  paletteGroupLabel: string;
}

/**
 * Tarjeta del catálogo.
 *
 * - El teléfono muestra el póster; la demo real solo se enciende al pasar el
 *   cursor o enfocar la tarjeta (escritorio) o al quedar centrada (celular).
 * - Los puntos de paleta re-tiñen la tarjeta, el fondo de la página (acento
 *   vivo) y la demo (`?palette=`). Elegir uno ya es pedir verla: se enciende.
 * - Toda la tarjeta lleva a la página de la colección; el teléfono viaja hasta
 *   su lugar allá (`<ViewTransition name>`), con la paleta elegida.
 */
export function CatalogCard({ card, priority }: { card: CatalogCardData; priority: boolean }) {
  const level = useSiteMotionLevel();
  const rootRef = useRef<HTMLLIElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [paletteId, setPaletteId] = useState(card.palettes[0]?.id);
  const [sensed, setSensed] = useState(false);
  const [asked, setAsked] = useState(false);
  const palette = card.palettes.find((entry) => entry.id === paletteId) ?? card.palettes[0];
  const defaultPalette = card.palettes[0]?.id;

  // "En foco": cursor o foco encima; en táctil, centrada en la pantalla.
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const on = () => setSensed(true);
      const off = () => setSensed(false);
      root.addEventListener('pointerenter', on);
      root.addEventListener('pointerleave', off);
      root.addEventListener('focusin', on);
      root.addEventListener('focusout', off);
      return () => {
        root.removeEventListener('pointerenter', on);
        root.removeEventListener('pointerleave', off);
        root.removeEventListener('focusin', on);
        root.removeEventListener('focusout', off);
      };
    }
    const observer = new IntersectionObserver(
      ([entry]) => setSensed(Boolean(entry?.isIntersecting)),
      { rootMargin: '-22% 0px -22% 0px', threshold: 0.6 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const accent = palette?.accent;
  // La colección en foco le presta su color a la página.
  useEffect(() => {
    if ((sensed || asked) && accent) setLiveAccent(accent);
  }, [sensed, asked, accent]);

  if (!palette) return null;
  const picked = palette.id !== defaultPalette;

  return (
    <li
      ref={rootRef}
      className="st-cat-card"
      data-flip={card.slug}
      data-card={card.slug}
      data-palette={palette.id}
      data-focus={sensed ? '' : undefined}
      style={
        { '--c-bg': palette.bg, '--c-fg': palette.fg, '--c-dot': palette.dot } as CSSProperties
      }
    >
      <div ref={stageRef} className="st-cat-card__arco">
        <span className="st-cat-card__velo" aria-hidden="true" />
        <span className="st-cat-card__num voz-mono" aria-hidden="true">
          {card.index}
        </span>
        <ViewTransition name={`telefono-${card.slug}`} share="st-viaje" default="none">
          <div className="st-cat-card__phone">
            <LivePhone
              src={demoSrc(card.demo, { palette: palette.id }, { palette: defaultPalette })}
              title={card.frameTitle}
              poster={card.poster}
              live={asked || (sensed && level !== 'minimo')}
              autoEnter
              interactive={false}
              priority={priority}
              sizes="(min-width: 1100px) 230px, (min-width: 700px) 28vw, 54vw"
            />
          </div>
        </ViewTransition>
      </div>

      <Link
        href={{
          pathname: '/colecciones/[slug]',
          params: { slug: card.slug },
          ...(picked ? { query: { palette: palette.id } } : {}),
        }}
        className="st-cat-card__link"
      >
        <span className="voz-mono st-cat-card__meta">
          <span>{card.typesLine}</span>
          <span className="st-cat-card__medio">{card.mediaLabel}</span>
        </span>
        <h2 className="st-cat-card__nombre">{card.name}</h2>
        <span className="st-cat-card__linea">{card.tagline}</span>
      </Link>

      <div role="group" aria-label={card.paletteGroupLabel} className="st-cat-card__puntos">
        {card.palettes.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className="st-punto"
            aria-pressed={entry.id === palette.id}
            aria-label={entry.name}
            title={entry.name}
            data-palette={entry.id}
            style={{ '--p-bg': entry.bg, '--p-dot': entry.dot } as CSSProperties}
            onClick={() => {
              setPaletteId(entry.id);
              setAsked(true);
            }}
          >
            <span aria-hidden="true" />
          </button>
        ))}
      </div>
    </li>
  );
}
