'use client';

import { useEffect, useMemo, useRef, type CSSProperties, type Ref } from 'react';

import {
  bigWordEm,
  flourishScale,
  pieceCount,
  revealStagger,
  splitPieces,
  weightValue,
  type BigWordPiece,
  type BigWordReveal,
} from './bigWord.logic';
import { cx, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import { watchScroll } from './scroll';
import { exitProgress, progressText } from './scroll.logic';

import './BigWord.css';

/**
 * `BigWord` · una palabra o cifra a pantalla completa ("Huge Type").
 *
 * ```tsx
 * <BigWord as="h2" text="Sí." flourish="quiero" weight={[250, 820]} exit />
 * <BigWord text="14.03" reveal="chars" ratio={1.08} />
 * <BigWord as="h1" text={names} when={introDone} />
 * ```
 *
 * - **Tamaño sin medir:** el ancho de la palabra se estima en `em` y el tamaño
 *   de letra sale del ancho del contenedor (`cqi`): cabe en una línea desde el
 *   primer pintado, sin salto. `ratio` ajusta familias más anchas o angostas;
 *   `em` fija el ancho a mano; `--mk-bw-max` limita el alto.
 * - **Revelado por máscara** (`reveal`: `chars`, `words` o `none`): cada pieza
 *   sube desde debajo de su renglón al entrar en pantalla. El estado oculto lo
 *   arma JavaScript y **solo si la palabra todavía no se ve**: lo primero que
 *   aparece en la pieza (LCP) nunca parte de invisible. `when={false}` retiene
 *   la entrada (por ejemplo, hasta que termine la apertura).
 * - **Peso variable animado** (`weight={[desde, hasta]}`): viaja de un peso al
 *   otro letra por letra. Si la familia no es variable, `axis="layers"` cruza
 *   dos capas (ligera y pesada) con opacidad.
 * - **`flourish`**: remate en cursiva, debajo (más pequeño: `flourishSize`) o en
 *   el mismo renglón (`inline`).
 * - **`exit`**: al salir por arriba, el scroll la recorta con una máscara.
 * - Los lectores de pantalla leen el texto completo una vez (`.mk-bigword__sr`).
 * - `minimo`: la palabra queda quieta, entera y en su peso final.
 */

export type { BigWordReveal } from './bigWord.logic';

type BigWordTag = 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'span';

export interface BigWordProps {
  /** La palabra o cifra. */
  text: string;
  /** Remate en cursiva. */
  flourish?: string;
  /** El remate va en el mismo renglón. */
  inline?: boolean;
  /** Tamaño del remate respecto a la palabra (0.42 debajo; 1 en el mismo renglón). */
  flourishSize?: number;
  as?: BigWordTag;
  reveal?: BigWordReveal;
  /** Pesos `[desde, hasta]` de la animación de peso. */
  weight?: readonly [number, number];
  /** `variable` (la familia tiene eje de peso) o `layers` (dos capas con opacidad). */
  axis?: 'variable' | 'layers';
  /** Salida por máscara atada al scroll. */
  exit?: boolean;
  /** `false` retiene la entrada. */
  when?: boolean;
  /** Ancho de la palabra en `em`, si no quieres la estimación. */
  em?: number;
  /** Factor de ancho de la familia (1 = serif de texto; una grotesca ancha, ~1.15). */
  ratio?: number;
  /** `letter-spacing` en `em` (también ajusta la estimación). Por defecto, -0.03. */
  tracking?: number;
  /** Texto para lectores de pantalla, si debe diferir de `text` + `flourish`. */
  label?: string;
  onShown?: () => void;
  level?: MotionLevel;
  className?: string;
}

const ROOT_MARGIN = '-8% 0px -8% 0px';

export function BigWord({
  text,
  flourish,
  inline = false,
  flourishSize,
  as = 'p',
  reveal = 'chars',
  weight,
  axis = 'variable',
  exit = false,
  when = true,
  em,
  ratio,
  tracking = -0.03,
  label,
  onShown,
  level: forcedLevel,
  className,
}: BigWordProps) {
  const level = useLevel(forcedLevel);
  const moves = allows.movement(level);
  const rootRef = useRef<HTMLElement>(null);
  const whenRef = useLatest(when);
  const onShownRef = useLatest(onShown);
  const syncRef = useRef<(() => void) | undefined>(undefined);
  const Tag = as as 'p';

  const { lines, count } = useMemo(() => {
    const word = splitPieces(text, reveal);
    const tail = flourish ? splitPieces(flourish, reveal, pieceCount(word)) : [];
    return { lines: [word, tail] as const, count: pieceCount(word) + pieceCount(tail) };
  }, [text, flourish, reveal]);
  const width = em ?? bigWordEm(text, flourish, { ratio, tracking, inline, flourishSize });
  const from = weight ? weightValue(weight[0], 300) : undefined;
  const to = weight ? weightValue(weight[1], 700) : undefined;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !moves) return;
    const state = { inView: false, shown: false };
    let first = true;

    const show = () => {
      state.shown = true;
      root.dataset.mkShown = '';
      observer.disconnect();
      onShownRef.current?.();
    };
    const sync = () => {
      if (!state.shown && state.inView && whenRef.current) show();
    };
    syncRef.current = sync;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        state.inView = entry.isIntersecting;
        if (first) {
          first = false;
          // Lo que ya se ve al cargar no se esconde (sería el LCP invisible):
          // solo se arma si aún no está en pantalla o si alguien la retiene.
          if (!(state.inView && whenRef.current) && reveal !== 'none') root.dataset.mkArmed = '';
        }
        sync();
      },
      { rootMargin: ROOT_MARGIN, threshold: 0.2 },
    );
    observer.observe(root);

    const stopExit = exit
      ? (() => {
          let last = '';
          return watchScroll(
            root,
            (rect, viewport) => exitProgress(rect.bottom, viewport),
            (progress) => {
              const value = progressText(progress);
              if (value === last) return;
              last = value;
              root.style.setProperty('--mk-bw-out', value);
            },
          );
        })()
      : undefined;

    return () => {
      observer.disconnect();
      stopExit?.();
      syncRef.current = undefined;
      root.style.removeProperty('--mk-bw-out');
      delete root.dataset.mkArmed;
      delete root.dataset.mkShown;
    };
  }, [moves, reveal, exit, text, flourish, whenRef, onShownRef]);

  // `when` cambia sin volver a montar el observador.
  useEffect(() => {
    syncRef.current?.();
  }, [when]);

  const style = {
    '--mk-bw-em': width,
    '--mk-bw-tracking': `${tracking}em`,
    '--mk-bw-flourish-size': flourishScale(flourishSize, inline),
    '--mk-bw-each': `${revealStagger(count, reveal)}ms`,
    ...(from !== undefined ? { '--mk-bw-from': from, '--mk-bw-to': to } : null),
  } as CSSProperties;

  const renderLine = (pieces: readonly BigWordPiece[]) =>
    pieces.map((piece, index) =>
      piece.space ? (
        <span key={index} className="mk-bigword__space">
          {piece.text}
        </span>
      ) : (
        <span
          key={index}
          className="mk-bigword__piece"
          style={{ '--i': piece.index } as CSSProperties}
        >
          <span className="mk-bigword__glyph mk-bigword__glyph--solid">{piece.text}</span>
          {weight && axis === 'layers' ? (
            <span className="mk-bigword__glyph mk-bigword__glyph--ghost">{piece.text}</span>
          ) : null}
        </span>
      ),
    );

  return (
    <Tag
      ref={rootRef as Ref<HTMLParagraphElement>}
      className={cx('mk-bigword', className)}
      data-level={level}
      data-reveal={reveal}
      data-axis={weight ? axis : undefined}
      data-weight={weight ? '' : undefined}
      data-inline={inline ? '' : undefined}
      data-exit={exit && moves ? '' : undefined}
      style={style}
    >
      <span className="mk-bigword__sr">{label ?? (flourish ? `${text} ${flourish}` : text)}</span>
      <span className="mk-bigword__visual" aria-hidden="true">
        <span className="mk-bigword__line">{renderLine(lines[0])}</span>
        {flourish ? (
          <>
            {inline ? ' ' : null}
            <em className="mk-bigword__line mk-bigword__flourish">{renderLine(lines[1])}</em>
          </>
        ) : null}
      </span>
    </Tag>
  );
}
