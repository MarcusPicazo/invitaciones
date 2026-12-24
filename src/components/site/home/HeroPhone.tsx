'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';

import { Curtain, type CurtainHandle } from '@/collections/_runtime/motion-kit/Curtain';
import { useTilt, useTiltPermission } from '@/collections/_runtime/motion-kit/Tilt';
import type { LiveAccent } from '@/lib/site/live-accent';

import { setLiveAccent } from '../LiveAccent';
import { LivePhone, type LivePhonePoster } from '../LivePhone';
import { useSiteMotionLevel } from '../SiteMotion';

/**
 * El teléfono del hero: muestra la apertura real de una colección destacada y
 * cambia a la siguiente cada 9 s con una cortina, re-tiñendo el sitio con su
 * acento (Apple iMac, Noomo Labs).
 *
 * - Lo primero que pinta es el póster de la primera colección (HTML del
 *   servidor). La pieza viva llega después: al primer gesto del visitante o,
 *   si no hay ninguno, unos segundos después de cargar. El titular no la espera.
 * - Con puntero fino el teléfono se inclina hasta 3° siguiendo el cursor y una
 *   luz suave lo acompaña (Immersive Garden); en celular sigue al giroscopio,
 *   y el permiso de iOS no se pide hasta que tocan el teléfono (`Tilt`).
 * - Los puntos de abajo eligen la colección a mano (y detienen la rotación):
 *   es la alternativa de teclado y la forma de pausar.
 * - Con las animaciones apagadas no rota sola ni monta la pieza viva.
 */
export interface HeroPhoneItem {
  slug: string;
  name: string;
  /** Demo a pantalla completa (enlace). */
  href: string;
  /** Demo que se monta dentro del teléfono. */
  src: string;
  frameTitle: string;
  poster?: LivePhonePoster;
  accent: LiveAccent;
  /** "Abrir la demo en vivo de Contraluz". */
  openLabel: string;
  /** "Mostrar Contraluz". */
  pickLabel: string;
}

interface HeroPhoneProps {
  items: readonly HeroPhoneItem[];
  labels: { nowShowing: string; pickGroup: string };
}

const ROTATE_MS = 9000;
/** Sin ningún gesto, la pieza viva se monta este rato después de cargar. */
const LIVE_AFTER_MS = 3200;
const WAKE_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'] as const;

export function HeroPhone({ items, labels }: HeroPhoneProps) {
  const level = useSiteMotionLevel();
  const moves = level !== 'minimo';
  const stageRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<CurtainHandle>(null);
  const tiltPermission = useTiltPermission();
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const [awake, setAwake] = useState(false);
  const [visible, setVisible] = useState(true);
  const busyRef = useRef(false);
  const active = items[index] ?? items[0];

  useTilt(stageRef, { max: 18, scope: 'window' });

  // El sitio toma el color de la colección en foco.
  useEffect(() => {
    if (active) setLiveAccent(active.accent);
  }, [active]);
  useEffect(() => () => setLiveAccent(null), []);

  // La pieza viva espera al primer gesto o a que la página lleve un rato quieta.
  useEffect(() => {
    if (awake) return;
    const wake = () => setAwake(true);
    const timer = window.setTimeout(wake, LIVE_AFTER_MS);
    WAKE_EVENTS.forEach((type) =>
      window.addEventListener(type, wake, { once: true, passive: true }),
    );
    return () => {
      window.clearTimeout(timer);
      WAKE_EVENTS.forEach((type) => window.removeEventListener(type, wake));
    };
  }, [awake]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const show = useCallback(
    async (next: number) => {
      if (busyRef.current || next === index) return;
      busyRef.current = true;
      try {
        // Sin cortina montada todavía, el cambio es directo.
        if (curtainRef.current) await curtainRef.current.play(() => setIndex(next));
        else setIndex(next);
      } finally {
        busyRef.current = false;
      }
    },
    [index],
  );

  // Rotación: cada 9 s, solo mientras el hero se ve y nadie eligió a mano.
  useEffect(() => {
    if (!auto || !moves || !awake || !visible || items.length < 2) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) void show((index + 1) % items.length);
    }, ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [auto, moves, awake, visible, index, items.length, show]);

  if (!active) return null;
  const rotating = auto && moves && awake && visible;

  return (
    <div ref={stageRef} className="st-hero__stage" data-rotating={rotating ? '' : undefined}>
      <span className="st-hero__velo velo-vivo" aria-hidden="true" />
      <span className="st-hero__luz" aria-hidden="true" />

      <p className="st-hero__rotulo voz-mono">
        <span className="text-marfil-2/70">
          {labels.nowShowing} · {String(index + 1).padStart(2, '0')}/
          {String(items.length).padStart(2, '0')}
        </span>
        <a href={active.href} className="st-hero__demo" aria-label={active.openLabel}>
          {active.name}
          <span aria-hidden="true"> ↗</span>
        </a>
      </p>

      <div
        className="st-hero__phone"
        onPointerDown={() => {
          // iOS: el permiso del giroscopio solo se pide cuando tocan el teléfono.
          if (tiltPermission.state === 'prompt') void tiltPermission.request();
        }}
      >
        <LivePhone
          src={active.src}
          title={active.frameTitle}
          poster={active.poster}
          live={awake && moves && visible}
          autoEnter
          interactive={false}
          priority
          sizes="(min-width: 768px) 340px, 46vw"
        >
          {awake ? (
            <Curtain
              ref={curtainRef}
              contained
              variant="bands"
              bands={5}
              duration={0.5}
              color={active.accent.accent}
            />
          ) : null}
        </LivePhone>
      </div>

      <div className="st-hero__ticks" role="group" aria-label={labels.pickGroup}>
        {items.map((item, itemIndex) => (
          <button
            key={item.slug}
            type="button"
            className="st-hero__tick"
            aria-pressed={itemIndex === index}
            aria-label={item.pickLabel}
            style={{ '--st-tick': item.accent.accent } as CSSProperties}
            onClick={() => {
              setAuto(false);
              setAwake(true);
              void show(itemIndex);
            }}
          >
            <span key={itemIndex === index ? `on-${index}` : 'off'} />
          </button>
        ))}
      </div>
    </div>
  );
}
