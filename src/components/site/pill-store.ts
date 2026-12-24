import type { ComponentProps } from 'react';

import type { Link } from '@/i18n/navigation';

/**
 * Estado de la píldora de navegación que le dictan las páginas. Lo escriben
 * `PillMode` y `PillHero` (`PillMode.tsx`) y lo lee `NavPill`.
 */
export type PillHref = ComponentProps<typeof Link>['href'];

export interface PillAction {
  /** `personalize` pinta "Personalize"; `create`, "Create yours". */
  mode: 'create' | 'personalize';
  /** A dónde lleva el botón. Por defecto, al Estudio. */
  href?: PillHref;
  /** Texto propio, si la página quiere otro. */
  label?: string;
}

export interface PillState {
  /** Hay un hero en pantalla: la píldora descansa (marca + menú), sin botón. */
  heroVisible: boolean;
  /** Lo que pidió la página con `PillMode`. */
  action: PillAction | null;
}

let state: PillState = { heroVisible: false, action: null };
const listeners = new Set<() => void>();

export function setPillState(patch: Partial<PillState>): void {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function subscribePill(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const readPill = (): PillState => state;

const serverState: PillState = { heroVisible: true, action: null };
export const readPillOnServer = (): PillState => serverState;
