'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

import type { Translator } from '../_contract/text';
import { loadKitGsap } from '../_runtime/motion-kit/clock';
import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { useSound } from '../_runtime/motion-kit/Sound';

import { place, SecretArt, StickerArt, type DoodleName } from './art';
import { clampDelta, tossDelta, uncovered } from './stickers.logic';

type Gsap = Awaited<ReturnType<typeof loadKitGsap>>['gsap'];
type DraggableInstance = InstanceType<(typeof import('gsap/Draggable'))['Draggable']>;

/**
 * Dónde empieza cada sticker (centro, en % del tablero), su giro y su tamaño.
 * Los tres primeros están apilados en el centro: debajo está la lámina secreta.
 */
const STICKERS: readonly { id: DoodleName; x: number; y: number; r: number; s: number }[] = [
  { id: 'disco', x: 50, y: 50, r: -8, s: 1.3 },
  { id: 'heart', x: 37, y: 40, r: -16, s: 1.12 },
  { id: 'star', x: 63, y: 61, r: 14, s: 1.12 },
  { id: 'bolt', x: 15, y: 17, r: -10, s: 0.9 },
  { id: 'cherry', x: 84, y: 15, r: 12, s: 0.92 },
  { id: 'smile', x: 16, y: 84, r: 8, s: 0.95 },
  { id: 'tape', x: 83, y: 85, r: -6, s: 1 },
  { id: 'spark', x: 52, y: 11, r: 0, s: 0.78 },
];

const STEP = 24;
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
};

/**
 * Tablero de stickers: se arrastran con el dedo o el mouse y siguen de largo al
 * soltarlos (inercia), se lanzan con un toque y se mueven con las flechas.
 * Debajo de la pila del centro hay una lámina secreta: aparece cuando ya ningún
 * sticker la tapa.
 *
 * El arrastre (GSAP `Draggable` + `InertiaPlugin`) se pide cuando la pieza
 * despierta, nunca con movimiento mínimo: ahí los stickers cambian de sitio sin
 * animación con un toque o con las flechas.
 */
export function Stickers({ t, lite }: { t: Translator; lite: boolean }) {
  const level = useMotionLevel();
  const { playCue } = useSound();
  const boardRef = useRef<HTMLDivElement>(null);
  const secretRef = useRef<HTMLDivElement>(null);
  const tools = useRef<{ gsap: Gsap; draggables: DraggableInstance[] } | null>(null);
  /** Sin GSAP (movimiento mínimo): desplazamiento de cada sticker, en píxeles. */
  const offsets = useRef(new Map<HTMLElement, { x: number; y: number }>());
  /** El dedo que ya estaba sobre un sticker cuando llegó el arrastre. */
  const pressed = useRef<{ target: HTMLElement; event: PointerEvent } | null>(null);
  const draggedAt = useRef(0);
  const tossedAt = useRef(0);
  const foundRef = useRef(false);
  const [found, setFound] = useState(false);

  const stickersOf = (board: HTMLElement) =>
    Array.from(board.querySelectorAll<HTMLElement>('.nd-sticker'));

  const check = useCallback(() => {
    const board = boardRef.current;
    const secret = secretRef.current;
    if (!board || !secret || foundRef.current) return;
    const boxes = stickersOf(board).map((sticker) => sticker.getBoundingClientRect());
    if (!uncovered(secret.getBoundingClientRect(), boxes)) return;
    foundRef.current = true;
    setFound(true);
    playCue('chime');
  }, [playCue]);

  /** Mueve un sticker sin sacarlo del tablero. Con `toss`, lo lanza girando. */
  const move = useCallback(
    (sticker: HTMLElement, dx: number, dy: number, toss: boolean) => {
      const board = boardRef.current;
      if (!board) return;
      const delta = clampDelta(
        sticker.getBoundingClientRect(),
        board.getBoundingClientRect(),
        dx,
        dy,
      );
      const kit = tools.current;
      if (!kit) {
        const at = offsets.current.get(sticker) ?? { x: 0, y: 0 };
        const next = { x: at.x + delta.dx, y: at.y + delta.dy };
        offsets.current.set(sticker, next);
        sticker.style.transform = `translate(${next.x.toFixed(1)}px, ${next.y.toFixed(1)}px)`;
        check();
        return;
      }
      kit.gsap.to(sticker, {
        x: Number(kit.gsap.getProperty(sticker, 'x')) + delta.dx,
        y: Number(kit.gsap.getProperty(sticker, 'y')) + delta.dy,
        rotation: toss ? (Math.random() - 0.5) * 70 : 0,
        duration: toss ? 0.75 : 0.2,
        ease: toss ? 'back.out(1.3)' : 'power2.out',
        overwrite: true,
        onComplete: () => {
          for (const draggable of kit.draggables) draggable.update();
          check();
        },
      });
    },
    [check],
  );

  const toss = useCallback(
    (sticker: HTMLElement) => {
      const board = boardRef.current;
      const now = performance.now();
      // El clic que cierra un arrastre no cuenta como toque, y un mismo toque
      // puede llegar dos veces (el clic del navegador y el aviso del arrastre).
      if (!board || now - draggedAt.current < 250 || now - tossedAt.current < 300) return;
      tossedAt.current = now;
      const delta = tossDelta(
        sticker.getBoundingClientRect(),
        board.getBoundingClientRect(),
        Math.random(),
        Math.random(),
        secretRef.current?.getBoundingClientRect(),
      );
      playCue('pop');
      move(sticker, delta.dx, delta.dy, true);
    },
    [move, playCue],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    move(event.currentTarget, arrow[0], arrow[1], false);
  };

  const reset = () => {
    const board = boardRef.current;
    if (!board) return;
    const stickers = stickersOf(board);
    offsets.current.clear();
    const kit = tools.current;
    if (kit) {
      kit.gsap.to(stickers, {
        x: 0,
        y: 0,
        rotation: 0,
        duration: 0.6,
        ease: 'mk.expo',
        overwrite: true,
        onComplete: () => {
          for (const draggable of kit.draggables) draggable.update();
        },
      });
    } else {
      for (const sticker of stickers) sticker.style.transform = '';
    }
  };

  // El arrastre con inercia. `level` vale `minimo` hasta que la pieza despierta.
  useEffect(() => {
    const board = boardRef.current;
    if (!board || level === 'minimo' || lite) return;
    let alive = true;
    let created: DraggableInstance[] = [];
    void (async () => {
      const [{ gsap }, { Draggable }, { InertiaPlugin }] = await Promise.all([
        loadKitGsap(),
        import('gsap/Draggable'),
        import('gsap/InertiaPlugin'),
      ]);
      if (!alive) return;
      gsap.registerPlugin(Draggable, InertiaPlugin);
      created = stickersOf(board).map((sticker) => {
        const draggable: DraggableInstance = new Draggable(sticker, {
          type: 'x,y',
          bounds: board,
          inertia: true,
          edgeResistance: 0.8,
          throwResistance: level === 'suave' ? 5000 : 2200,
          minimumMovement: 5,
          onDragStart: () => {
            sticker.dataset.held = '';
          },
          // Física ligera: el sticker se ladea hacia donde lo llevan.
          onDrag: () => {
            gsap.to(sticker, {
              rotation: Math.max(-22, Math.min(22, draggable.deltaX * 1.6)),
              duration: 0.25,
              overwrite: 'auto',
            });
          },
          onDragEnd: () => {
            delete sticker.dataset.held;
            draggedAt.current = performance.now();
            gsap.to(sticker, {
              rotation: 0,
              duration: 0.9,
              ease: 'elastic.out(1, 0.45)',
              overwrite: 'auto',
            });
            check();
          },
          onThrowComplete: check,
          // En pantallas táctiles el arrastre se queda con el toque: él avisa del "clic".
          // Se lanza un instante después, cuando el arrastre ya soltó el sticker.
          onClick: () => {
            window.setTimeout(() => {
              if (alive) toss(sticker);
            }, 0);
          },
        });
        return draggable;
      });
      tools.current = { gsap, draggables: created };
      // Si el invitado ya tenía el dedo sobre un sticker, el arrastre empieza ahí.
      const held = pressed.current;
      if (held)
        created.find((draggable) => draggable.target === held.target)?.startDrag(held.event);
    })();
    return () => {
      alive = false;
      for (const draggable of created) draggable.kill();
      tools.current = null;
    };
  }, [level, lite, check, toss]);

  return (
    <div className="nd-board-wrap" data-rise="">
      <div ref={boardRef} className="nd-board" role="group" aria-label={t('stickers.board')}>
        <div
          ref={secretRef}
          className="nd-secret"
          data-found={found ? '' : undefined}
          aria-hidden={!found}
        >
          <SecretArt />
          <p className="nd-label">{t('secret.label')}</p>
          <p className="nd-secret__title">{t('secret.title')}</p>
        </div>
        {STICKERS.map((sticker, index) => (
          <button
            key={sticker.id}
            type="button"
            className="nd-sticker"
            style={{ ...place(sticker.x, sticker.y, sticker.r), '--s': sticker.s } as CSSProperties}
            aria-label={t(`stickers.names.${sticker.id}`)}
            data-cursor=""
            data-cursor-label={t('stickers.drag')}
            onClick={(event) => toss(event.currentTarget)}
            onKeyDown={onKeyDown}
            onPointerDown={(event) => {
              pressed.current = { target: event.currentTarget, event: event.nativeEvent };
            }}
            onPointerUp={() => {
              pressed.current = null;
            }}
            onPointerCancel={() => {
              pressed.current = null;
            }}
          >
            <StickerArt name={sticker.id} tone={index} />
          </button>
        ))}
      </div>
      <p className="nd-small nd-board__hint" data-found={found ? '' : undefined}>
        {found ? t('secret.text') : t('stickers.hint')}
      </p>
      <button type="button" className="nd-link" onClick={reset}>
        {t('stickers.reset')}
      </button>
      <p className="mk-sr" role="status">
        {found ? t('secret.found') : ''}
      </p>
    </div>
  );
}
