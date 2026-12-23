'use client';

import { useEffect, useMemo } from 'react';

import type { Locale } from '@/i18n/locales';

import { useLiteMode } from '../_runtime/environment';
import type { MotionLevel } from '../_runtime/motion-kit/levels';
import { useMotionControl } from '../_runtime/motion-kit/MotionLevel';

import { applySectionVisibility } from './appearance';
import { pieces } from './pieces';
import type { CollectionSlug } from './registry';
import type { PieceId, PieceProps } from './types';

export interface PieceHostProps extends Omit<
  PieceProps,
  'reducedMotion' | 'lite' | 'onLocaleChange' | 'motion'
> {
  collection: CollectionSlug;
  piece: PieceId;
  /** Cambia el idioma. Solo se pasa a la pieza si el evento tiene más de un idioma. */
  onLocaleChange: (locale: Locale) => void;
  /** Fuerza movimiento reducido o modo ligero aunque el dispositivo no lo pida. */
  forceReducedMotion?: boolean;
  forceLite?: boolean;
  /** Niveles de movimiento que la colección distingue (`motionLevels` del manifiesto). */
  motionLevels?: readonly MotionLevel[];
  /** Fuerza un nivel concreto sin mirar el dispositivo (Estudio, `?level=`). */
  forceLevel?: MotionLevel;
  /**
   * Ids de las secciones fijas de la colección (`sections` del manifiesto con
   * `fixed`): nunca se ocultan, aunque el evento las traiga apagadas de otra colección.
   */
  fixedSections?: readonly string[];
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
  motionLevels,
  forceLevel,
  fixedSections,
  ...props
}: PieceHostProps) {
  const liteMode = useLiteMode();
  // Junta lo que eligió el anfitrión, lo que pide el sistema del invitado, su
  // dispositivo y el interruptor "Animaciones".
  const motion = useMotionControl({
    requested: props.data.appearance.motion,
    supported: motionLevels,
    forceReduced: forceReducedMotion,
    forceLevel,
  });
  const { locale } = props;
  // `appearance.sections` es de la página del evento: lo que el anfitrión ocultó
  // en el Estudio le llega apagado. Si no ocultó nada, son los mismos datos (el
  // mismo objeto), y la invitación y el álbum nunca cambian.
  const data = useMemo(
    () => (piece === 'site' ? applySectionVisibility(props.data, fixedSections) : props.data),
    [piece, props.data, fixedSections],
  );

  // El idioma cambia sin recargar: `<html lang>` debe seguirlo.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const Piece = pieces[collection][piece];
  if (!Piece) return null;

  return (
    <Piece
      {...props}
      data={data}
      onLocaleChange={props.data.locales.length > 1 ? onLocaleChange : undefined}
      reducedMotion={motion.level === 'minimo'}
      lite={liteMode || forceLite}
      motion={motion}
    />
  );
}
