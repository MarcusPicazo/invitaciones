'use client';

import dynamic from 'next/dynamic';

import type { CollectionSlug } from './registry';
import type { PieceComponent, PieceId } from './types';

/**
 * Piezas de cada colección, con carga diferida.
 *
 * Cada `dynamic(() => import(...))` crea un paquete aparte de JavaScript y CSS:
 * el navegador solo descarga la pieza que se va a mostrar. Por eso este archivo
 * nunca debe importar una pieza de forma directa.
 *
 * Para sumar una colección: agrega su entrada aquí (y en `registry.ts`).
 * TypeScript avisa si falta alguna.
 */
export const pieces: Record<CollectionSlug, Partial<Record<PieceId, PieceComponent>>> = {
  contraluz: {
    invitation: dynamic(() => import('../contraluz/Invitation')),
    site: dynamic(() => import('../contraluz/EventSite')),
  },
  'quince-vueltas': {
    invitation: dynamic(() => import('../quince-vueltas/Invitation')),
    site: dynamic(() => import('../quince-vueltas/EventSite')),
  },
  velo: {
    invitation: dynamic(() => import('../velo/Invitation')),
    site: dynamic(() => import('../velo/EventSite')),
    album: dynamic(() => import('../velo/Album')),
  },
  'jardin-nocturno': {
    invitation: dynamic(() => import('../jardin-nocturno/Invitation')),
    site: dynamic(() => import('../jardin-nocturno/EventSite')),
    album: dynamic(() => import('../jardin-nocturno/Album')),
  },
  carta: {
    invitation: dynamic(() => import('../carta/Invitation')),
    site: dynamic(() => import('../carta/EventSite')),
    album: dynamic(() => import('../carta/Album')),
  },
  marea: {
    invitation: dynamic(() => import('../marea/Invitation')),
    site: dynamic(() => import('../marea/EventSite')),
    album: dynamic(() => import('../marea/Album')),
  },
  constelacion: {
    invitation: dynamic(() => import('../constelacion/Invitation')),
    site: dynamic(() => import('../constelacion/EventSite')),
    album: dynamic(() => import('../constelacion/Album')),
  },
  petalos: {
    invitation: dynamic(() => import('../petalos/Invitation')),
    site: dynamic(() => import('../petalos/EventSite')),
    album: dynamic(() => import('../petalos/Album')),
  },
  piedra: {
    invitation: dynamic(() => import('../piedra/Invitation')),
    site: dynamic(() => import('../piedra/EventSite')),
    album: dynamic(() => import('../piedra/Album')),
  },
  'corona-de-luz': {
    invitation: dynamic(() => import('../corona-de-luz/Invitation')),
    site: dynamic(() => import('../corona-de-luz/EventSite')),
    album: dynamic(() => import('../corona-de-luz/Album')),
  },
  'neon-dulce': {
    invitation: dynamic(() => import('../neon-dulce/Invitation')),
    site: dynamic(() => import('../neon-dulce/EventSite')),
    album: dynamic(() => import('../neon-dulce/Album')),
  },
  promocion: {
    invitation: dynamic(() => import('../promocion/Invitation')),
    site: dynamic(() => import('../promocion/EventSite')),
    album: dynamic(() => import('../promocion/Album')),
  },
};
