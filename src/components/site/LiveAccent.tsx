'use client';

import { useEffect, useSyncExternalStore } from 'react';

import {
  BRAND_ACCENT,
  toLiveAccent,
  type LiveAccent as LiveAccentValue,
  type LiveAccentSource,
} from '@/lib/site/live-accent';

/**
 * Acento vivo · "la escena se re-tiñe con tu elección" (Apple iMac, Noomo Labs, Dropbox).
 *
 * Un solo mecanismo para todo el sitio público:
 *
 * ```tsx
 * setLiveAccent(accent);            // desde un manejador o un efecto: re-tiñe el sitio
 * setLiveAccent(null);              // vuelve al oro de la marca
 * <LiveAccent accent={accent} />    // lo fija mientras la página esté montada
 * const { accent, text } = useLiveAccent();
 * ```
 *
 * `accent` puede ser un acento ya resuelto (`collectionLiveAccent(manifest)` en el
 * servidor), un hex o el id de una paleta de la biblioteca. La guarda de
 * contraste vive en `src/lib/site/live-accent.ts`.
 *
 * Escribe cuatro variables en `<html>` (así también las ven la cortina entre
 * rutas y las View Transitions):
 *
 * | Variable                | Utilidad Tailwind  | Para qué                         |
 * | ----------------------- | ------------------ | -------------------------------- |
 * | `--acento-vivo`         | `bg-vivo`, `border-vivo` | fondos y líneas            |
 * | `--acento-vivo-texto`   | `text-vivo-texto`  | texto sobre la tinta (AA)        |
 * | `--sobre-acento-vivo`   | `text-sobre-vivo`  | texto encima del acento          |
 * | `--velo-vivo`           | `velo-vivo`        | resplandor radial al 12 %        |
 *
 * El navegador interpola las tres primeras de color en 600 ms (están registradas
 * con `@property` en `src/styles/site.css`). `LiveAccentRoot`, en el layout de
 * `(web)`, las retira al salir del sitio público (el Estudio no las usa).
 */

const VARS = {
  accent: '--acento-vivo',
  text: '--acento-vivo-texto',
  on: '--sobre-acento-vivo',
  veil: '--velo-vivo',
} as const;

let current: LiveAccentValue = BRAND_ACCENT;
const listeners = new Set<() => void>();

function write(value: LiveAccentValue | null) {
  const style = document.documentElement.style;
  for (const key of Object.keys(VARS) as (keyof typeof VARS)[]) {
    if (value) style.setProperty(VARS[key], value[key]);
    else style.removeProperty(VARS[key]);
  }
}

/** Re-tiñe el sitio con el acento de una colección o paleta. `null` vuelve al oro de la marca. */
export function setLiveAccent(source: LiveAccentSource | null): void {
  const next = toLiveAccent(source);
  if (next.accent === current.accent && next.text === current.text) return;
  current = next;
  if (typeof document !== 'undefined') write(next === BRAND_ACCENT ? null : next);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Acento vivo actual, por si un componente lo necesita en JS (un lienzo, una cortina). */
export function useLiveAccent(): LiveAccentValue {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => BRAND_ACCENT,
  );
}

/**
 * Fija el acento vivo mientras esté montado (una página de colección, por
 * ejemplo) y lo devuelve al oro de la marca al desmontarse.
 */
export function LiveAccent({ accent }: { accent: LiveAccentSource | null }) {
  useEffect(() => {
    setLiveAccent(accent);
    return () => setLiveAccent(null);
  }, [accent]);
  return null;
}

/** Va una vez en el layout del sitio público: limpia las variables al salir de él. */
export function LiveAccentRoot() {
  useEffect(() => () => setLiveAccent(null), []);
  return null;
}
