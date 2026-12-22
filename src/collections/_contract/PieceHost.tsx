'use client';

import { useEffect } from 'react';

import type { Locale } from '@/i18n/locales';

import { useLiteMode, usePrefersReducedMotion } from '../_runtime/environment';

import { pieces } from './pieces';
import type { CollectionSlug } from './registry';
import type { PieceId, PieceProps } from './types';

export interface PieceHostProps extends Omit<
  PieceProps,
  'reducedMotion' | 'lite' | 'onLocaleChange'
> {
  collection: CollectionSlug;
  piece: PieceId;
  /** Cambia el idioma. Solo se pasa a la pieza si el evento tiene más de un idioma. */
  onLocaleChange: (locale: Locale) => void;
  /** Fuerza movimiento reducido o modo ligero aunque el dispositivo no lo pida. */
  forceReducedMotion?: boolean;
  forceLite?: boolean;
}

/**
 * Monta una pieza de una colección.
 *
 * Es el único punto donde la plataforma toca una colección: elige el componente
 * (con carga diferida), averigua qué pide el dispositivo del invitado
 * (movimiento reducido, modo ligero) y le pasa todo por props.
 */
export function PieceHost({
  collection,
  piece,
  onLocaleChange,
  forceReducedMotion = false,
  forceLite = false,
  ...props
}: PieceHostProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const liteMode = useLiteMode();
  const { locale } = props;

  // El idioma cambia sin recargar: `<html lang>` debe seguirlo.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const Piece = pieces[collection][piece];
  if (!Piece) return null;

  return (
    <Piece
      {...props}
      onLocaleChange={props.data.locales.length > 1 ? onLocaleChange : undefined}
      reducedMotion={prefersReducedMotion || forceReducedMotion}
      lite={liteMode || forceLite}
    />
  );
}
