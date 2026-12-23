'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { loadKitGsap } from './clock';
import { gsapEase } from './easings';
import { cx, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import {
  hasEntered,
  pieceDuration,
  SCRAMBLE_CHARSET,
  scrambleFrame,
  splitTypes,
  staggerEach,
  type SplitBy,
} from './split-reveal.logic';

import './SplitReveal.css';

/**
 * `SplitReveal` · texto que se arma por letras, palabras o líneas.
 *
 * ```tsx
 * <SplitReveal as="h2" text={title} by="chars" mask />
 * <SplitReveal as="p" text={quote} by="lines" once={false} />
 * <SplitReveal as="p" text={date} by="chars" scramble />
 * <SplitReveal as="h1" text={names} when={introDone} />
 * ```
 *
 * - El texto está en el HTML del servidor. Los lectores de pantalla leen el
 *   texto completo (`.mk-split__sr`); las piezas visuales van con `aria-hidden`.
 * - Se dispara al entrar al viewport. Con `once={false}` se deshace al salir y
 *   vuelve a armarse al regresar.
 * - `mask`: cada línea queda recortada y las piezas suben desde abajo.
 * - `scramble`: efecto "decode"; las letras pasan por signos al azar antes de
 *   asentarse (o pasa un juego de signos propio como texto).
 * - `when={false}` retiene la entrada aunque esté en pantalla (por ejemplo,
 *   hasta que termine la apertura).
 * - `children` permite que la versión visual lleve marcado (`<em>`); `text`
 *   sigue siendo lo que se lee.
 * - `prepaint`: oculta el texto por CSS desde el primer pintado (con respaldo a
 *   los 3 s) para que no se vea un instante antes de animarse. No lo uses en el
 *   texto principal de la pantalla (LCP).
 * - `suave`: igual, más corto. `minimo`: un fundido simple, sin partir el texto
 *   y sin GSAP; lo que ya está en pantalla al cargar no se toca.
 */

export type { SplitBy } from './split-reveal.logic';

type SplitTag =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'p'
  | 'span'
  | 'div'
  | 'blockquote'
  | 'li'
  | 'figcaption'
  | 'strong'
  | 'em';

export interface SplitRevealProps {
  /** El texto. Es lo que leen los lectores de pantalla. */
  text: string;
  /** Versión visual con marcado. Por defecto, `text`. */
  children?: ReactNode;
  as?: SplitTag;
  by?: SplitBy;
  /** Máscara de línea: las piezas suben desde debajo de su renglón. */
  mask?: boolean;
  /** Efecto "decode". `true` usa letras y números; un texto, sus propios signos. */
  scramble?: boolean | string;
  /** `false`: se deshace al salir del viewport y vuelve a entrar. */
  once?: boolean;
  /** `false` retiene la entrada. */
  when?: boolean;
  /** Segundos de espera antes de empezar. */
  delay?: number;
  /** Segundos que tarda cada pieza (en `cine`). */
  duration?: number;
  /** Parte del elemento que debe verse para disparar (0–1). */
  threshold?: number;
  prepaint?: boolean;
  level?: MotionLevel;
  className?: string;
}

/** Margen del observador: el texto entra y sale un poco dentro de la pantalla, no en el borde. */
const ROOT_MARGIN = '-6% 0px -6% 0px';

export function SplitReveal({
  text,
  children,
  as = 'div',
  by = 'words',
  mask = false,
  scramble = false,
  once = true,
  when = true,
  delay = 0,
  duration,
  threshold = 0.25,
  prepaint = false,
  level: forcedLevel,
  className,
}: SplitRevealProps) {
  const level = useLevel(forcedLevel);
  const rootRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLSpanElement>(null);
  const whenRef = useLatest(when);
  const syncRef = useRef<(() => void) | undefined>(undefined);
  const charset = typeof scramble === 'string' ? scramble : SCRAMBLE_CHARSET;
  const scrambles = Boolean(scramble);
  const splitBy: SplitBy = scrambles ? 'chars' : by;

  useEffect(() => {
    const root = rootRef.current;
    const visual = visualRef.current;
    if (!root || !visual) return;

    const state = { inView: false, shown: false };
    let observer: IntersectionObserver | undefined;
    let play = () => {};
    let undo = () => {};

    const sync = () => {
      const wanted = state.inView && whenRef.current;
      if (wanted && !state.shown) {
        state.shown = true;
        play();
        if (once) observer?.disconnect();
      } else if (!wanted && state.shown && !once) {
        state.shown = false;
        undo();
      }
    };
    syncRef.current = sync;

    const observe = () => {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          state.inView =
            entry.isIntersecting &&
            (state.shown ||
              hasEntered(
                entry.intersectionRatio,
                threshold,
                entry.intersectionRect.height,
                entry.rootBounds?.height ?? 0,
              ));
          sync();
        },
        { threshold: [0, threshold], rootMargin: ROOT_MARGIN },
      );
      observer.observe(root);
    };

    // ── `minimo`: fundido simple, sin partir el texto ──
    if (!allows.movement(level)) {
      const belowFold = root.getBoundingClientRect().top > window.innerHeight;
      if (belowFold || prepaint) {
        root.dataset.mkArmed = 'fade';
        play = () => {
          root.dataset.mkShown = '';
        };
        undo = () => {
          delete root.dataset.mkShown;
        };
        observe();
      }
      return () => {
        observer?.disconnect();
        syncRef.current = undefined;
        delete root.dataset.mkArmed;
        delete root.dataset.mkShown;
      };
    }

    // ── `cine` y `suave`: SplitText ──
    let cancelled = false;
    let revert = () => {};

    // En cadena, no a la par: si GSAP no va a llegar (movimiento reducido), SplitText
    // tampoco se descarga.
    const tools = loadKitGsap().then(async (kit) => [kit, await import('gsap/SplitText')] as const);
    void tools.then(([{ gsap }, module]) => {
      if (cancelled) return;
      gsap.registerPlugin(module.SplitText);

      let tween: gsap.core.Tween | undefined;
      let unlockWidths = () => {};

      const build = (split: InstanceType<typeof module.SplitText>) => {
        tween?.kill();
        unlockWidths();
        const pieces = (
          splitBy === 'chars' ? split.chars : splitBy === 'words' ? split.words : split.lines
        ) as HTMLElement[];
        const seconds = pieceDuration(splitBy, level, duration);
        const each = staggerEach(pieces.length, splitBy, level);

        if (scrambles) {
          const original = pieces.map((piece) => piece.textContent ?? '');
          const proxy = { value: 0 };
          let locked = false;
          unlockWidths = () => {
            if (!locked) return;
            locked = false;
            pieces.forEach((piece) => {
              piece.style.width = '';
              piece.style.textAlign = '';
            });
          };
          const lockWidths = () => {
            if (locked) return;
            locked = true;
            // Cada letra conserva su ancho para que el renglón no baile.
            const widths = pieces.map((piece) => piece.getBoundingClientRect().width);
            pieces.forEach((piece, index) => {
              piece.style.width = `${widths[index] ?? 0}px`;
              piece.style.textAlign = 'center';
            });
          };
          const paint = () => {
            const settled = proxy.value <= 0 || proxy.value >= 1;
            if (settled) unlockWidths();
            else lockWidths();
            const frame = Math.floor(performance.now() / 55);
            scrambleFrame(original, proxy.value, frame, charset).forEach((glyph, index) => {
              const piece = pieces[index];
              if (!piece) return;
              piece.style.opacity = glyph === null ? '0' : '1';
              const next = glyph ?? original[index] ?? '';
              if (piece.textContent !== next) piece.textContent = next;
            });
          };
          tween = gsap.to(proxy, {
            value: 1,
            duration: seconds + each * pieces.length,
            delay,
            ease: 'none',
            paused: true,
            onUpdate: paint,
            onReverseComplete: paint,
          });
          paint();
        } else {
          const from = mask ? { yPercent: 108 } : { y: '0.55em', opacity: 0 };
          const to = mask ? { yPercent: 0 } : { y: 0, opacity: 1 };
          tween = gsap.fromTo(pieces, from, {
            ...to,
            duration: seconds,
            delay,
            ease: gsapEase('expo'),
            stagger: each,
            paused: true,
            immediateRender: true,
          });
        }
        // Al volver a partir (cambio de ancho, fuentes), conserva lo ya mostrado.
        if (state.shown) tween.progress(1);
      };

      const split = module.SplitText.create(visual, {
        type: splitTypes(splitBy, mask),
        mask: mask ? 'lines' : undefined,
        aria: 'none',
        autoSplit: splitBy === 'lines' || mask,
        linesClass: 'mk-split__line',
        wordsClass: 'mk-split__word',
        charsClass: 'mk-split__char',
        onSplit: build,
      });

      play = () => {
        tween?.timeScale(1).play();
      };
      undo = () => {
        tween?.timeScale(2).reverse();
      };
      revert = () => {
        tween?.kill();
        unlockWidths();
        split.revert();
      };
      root.dataset.mkArmed = 'split';
      observe();
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      syncRef.current = undefined;
      revert();
      delete root.dataset.mkArmed;
    };
  }, [
    level,
    splitBy,
    mask,
    scrambles,
    charset,
    once,
    delay,
    duration,
    threshold,
    prepaint,
    text,
    whenRef,
  ]);

  // `when` cambia sin volver a partir el texto.
  useEffect(() => {
    syncRef.current?.();
  }, [when]);

  const Tag = as as 'div';

  return (
    <Tag
      ref={rootRef}
      className={cx('mk-split', className)}
      data-level={level}
      data-by={splitBy}
      data-prepaint={prepaint ? '' : undefined}
    >
      <span className="mk-split__sr">{text}</span>
      <span key={text} ref={visualRef} className="mk-split__visual" aria-hidden="true">
        {children ?? text}
      </span>
    </Tag>
  );
}
