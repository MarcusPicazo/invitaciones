'use client';

import { useEffect, useMemo } from 'react';

import type { Locale } from '@/i18n/locales';

import { useLiteMode, useMotionSwitch, usePrefersReducedMotion } from '../_runtime/environment';

import { applyAppearance } from './appearance';
import { resolveMotionLevel } from './motion-level';
import { pieces } from './pieces';
import type { CollectionSlug } from './registry';
import type { HostManifest } from './host-manifest';
import type { PieceId, PieceProps } from './types';

export interface PieceHostProps extends Omit<
  PieceProps,
  'motionLevel' | 'motionControl' | 'reducedMotion' | 'lite' | 'onLocaleChange'
> {
  collection: CollectionSlug;
  piece: PieceId;
  /** Del manifiesto de la colección: niveles de movimiento, secciones y espacios de medios. */
  manifest: HostManifest;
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
 * (movimiento reducido, modo ligero, interruptor de animaciones), resuelve el
 * nivel de movimiento, aplica la apariencia del evento (secciones ocultas,
 * fotos de los espacios de medios) y le pasa todo por props.
 */
export function PieceHost({
  collection,
  piece,
  manifest,
  onLocaleChange,
  forceReducedMotion = false,
  forceLite = false,
  ...props
}: PieceHostProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const liteMode = useLiteMode();
  const motionControl = useMotionSwitch();
  const { locale } = props;

  const lite = liteMode || forceLite;
  // El invitado manda sobre el anfitrión: movimiento reducido o interruptor
  // apagado dan `minimo`; el modo ligero, como mucho `suave`.
  const motionLevel = resolveMotionLevel({
    requested: props.data.appearance.motion,
    prefersReducedMotion: prefersReducedMotion || forceReducedMotion,
    userDisabled: !motionControl.enabled,
    lite,
    supported: manifest.motionLevels,
  });

  // Con un evento que no usa secciones ni medios nuevos devuelve el mismo objeto.
  const data = useMemo(() => applyAppearance(props.data, manifest), [props.data, manifest]);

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
      motionLevel={motionLevel}
      motionControl={motionControl}
      // Las colecciones anteriores a los niveles leen estas dos: `minimo` es su
      // movimiento reducido y `suave` su modo ligero.
      reducedMotion={motionLevel === 'minimo'}
      lite={lite || motionLevel === 'suave'}
    />
  );
}
