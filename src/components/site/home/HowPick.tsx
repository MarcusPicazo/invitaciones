'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import type { LiveAccent } from '@/lib/site/live-accent';

import { setLiveAccent } from '../LiveAccent';
import { LivePhone, type LivePhonePoster } from '../LivePhone';
import { playSiteCue } from '../site-sound';
import { useSiteMotionLevel } from '../SiteMotion';

import { ScrollScene } from './ScrollScene';

/**
 * Cómo funciona · 2 · "Pick a collection, make it yours."
 *
 * Chips de paleta que entran con una curva no lineal (Dropbox Brand
 * Guidelines). El scroll "pulsa" uno tras otro y la pieza real del teléfono se
 * re-tiñe con cada uno (`?palette=`); después cambia el par tipográfico
 * (`?font=`). Mientras la pieza nueva carga, la pantalla se lava con los
 * colores de la paleta elegida. Los chips también son botones: se pueden
 * pulsar a mano (y con teclado), con o sin animaciones.
 */
export interface HowPickPalette {
  id: string;
  name: string;
  /** Fondo, tinta y acento de la paleta, para el chip y el lavado. */
  base: string;
  ink: string;
  color: string;
  accent: LiveAccent;
}

export interface HowPickFont {
  id: string;
  /** Familia de títulos del par ("Bodoni Moda"). */
  name: string;
}

interface HowPickProps {
  head: ReactNode;
  headId: string;
  /** La primera es la que trae la colección. */
  palettes: readonly HowPickPalette[];
  fonts: readonly HowPickFont[];
  phone: { src: string; title: string; poster?: LivePhonePoster };
  labels: { palettes: string; fonts: string; collection: string };
}

const SRC_DELAY_MS = 380;

export function HowPick({ head, headId, palettes, fonts, phone, labels }: HowPickProps) {
  const level = useSiteMotionLevel();
  const rootRef = useRef<HTMLDivElement>(null);
  const [palette, setPalette] = useState(0);
  const [font, setFont] = useState(0);
  const [asked, setAsked] = useState(false);
  const [inView, setInView] = useState(false);
  const [src, setSrc] = useState(phone.src);

  // Pasos del scroll: primero las paletas (desde la segunda), luego las tipografías.
  const steps = palettes.length - 1 + (fonts.length - 1);
  const marks = Array.from({ length: steps }, (_, index) => 0.12 + (index * 0.72) / steps);

  const onStep = (step: number | null) => {
    // Sin fijar (animaciones apagadas): vuelve a como viene la colección.
    if (step === null) {
      setPalette(0);
      setFont(0);
      return;
    }
    setPalette(Math.min(step, palettes.length - 1));
    setFont(Math.max(0, step - (palettes.length - 1)));
  };

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const chosen = palettes[palette] ?? palettes[0];
  const chosenFont = fonts[font] ?? fonts[0];

  // El sitio entero toma el acento de la paleta pulsada.
  useEffect(() => {
    if (inView && chosen) setLiveAccent(chosen.accent);
  }, [inView, chosen]);

  // La pieza cambia un momento después: quien pasa rápido no carga cada paso.
  const wanted = (() => {
    const query = new URLSearchParams();
    if (palette > 0 && chosen) query.set('palette', chosen.id);
    if (font > 0 && chosenFont) query.set('font', chosenFont.id);
    const text = query.toString();
    return text ? `${phone.src}?${text}` : phone.src;
  })();
  useEffect(() => {
    const timer = window.setTimeout(() => setSrc(wanted), SRC_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [wanted]);

  if (!chosen || !chosenFont) return null;
  const changed = palette > 0 || font > 0;

  return (
    <ScrollScene
      className="st-como st-como--elige"
      length={2.2}
      marks={marks}
      onStep={onStep}
      labelledBy={headId}
    >
      <div className="st-como__copy">
        {head}
        <div className="st-elige__grupos">
          <div className="st-elige__grupo" role="group" aria-label={labels.palettes}>
            <p className="voz-mono" aria-hidden="true">
              {labels.palettes}
            </p>
            <div className="st-elige__chips">
              {palettes.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className="st-elige__chip"
                  aria-pressed={index === palette}
                  data-palette={item.id}
                  style={
                    {
                      '--i': index,
                      '--chip-base': item.base,
                      '--chip-color': item.color,
                    } as CSSProperties
                  }
                  onClick={() => {
                    setAsked(true);
                    playSiteCue('tap');
                    setPalette(index);
                  }}
                >
                  <span className="st-elige__muestra" aria-hidden="true" />
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          <div className="st-elige__grupo" role="group" aria-label={labels.fonts}>
            <p className="voz-mono" aria-hidden="true">
              {labels.fonts}
            </p>
            <div className="st-elige__chips">
              {fonts.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className="st-elige__chip st-elige__chip--letra"
                  aria-pressed={index === font}
                  data-font={item.id}
                  style={{ '--i': palettes.length + index } as CSSProperties}
                  onClick={() => {
                    setAsked(true);
                    playSiteCue('tap');
                    setFont(index);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div ref={rootRef} className="st-como__demo st-elige__demo">
        <span className="st-elige__velo velo-vivo" aria-hidden="true" />
        <div className="st-elige__telefono">
          <LivePhone
            src={src}
            title={phone.title}
            poster={phone.poster}
            // Con las animaciones apagadas solo se enciende si la persona pulsó un chip.
            live={inView && (level !== 'minimo' || asked)}
            autoEnter
            interactive={false}
            sizes="(min-width: 768px) 300px, 56vw"
          >
            <span
              className="st-elige__lavado"
              data-on={changed ? '' : undefined}
              aria-hidden="true"
              style={
                {
                  '--chip-base': chosen.base,
                  '--chip-ink': chosen.ink,
                  '--chip-color': chosen.color,
                } as CSSProperties
              }
            >
              <span className="voz-mono">{labels.collection}</span>
              <span className="st-elige__lavado-nombre voz-serif">{chosen.name}</span>
              <span className="st-elige__lavado-raya" />
              <span className="voz-mono">{chosenFont.name}</span>
            </span>
          </LivePhone>
        </div>
        <p className="st-elige__estado voz-mono" role="status" aria-live="polite">
          {chosen.name} · {chosenFont.name}
        </p>
      </div>
    </ScrollScene>
  );
}
