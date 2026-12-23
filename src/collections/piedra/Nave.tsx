'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { Scene, SceneLayer } from '../_runtime/motion-kit/Scene';

import { ArchWall } from './art';
import { altarGlow, archCamera, roman, stationOpacities } from './geometry';

export interface Station {
  label: string;
  value: string;
  detail?: string;
}

interface NaveProps {
  stations: Station[];
  /** Los nombres, para el altar. */
  title: string;
  labels: { label: string; kicker: string; altar: string };
}

const VARIABLES = ['--pd-glow', '--pd-walk'];
for (let index = 0; index < 4; index += 1) {
  VARIABLES.push(`--pd-s${index + 1}`, `--pd-o${index + 1}`, `--pd-st${index}`);
}

/**
 * Opacidad de una parada mientras la escena está fijada: la variable que
 * escribe `paint` o, antes de que llegue el primer avance, su estado de reposo
 * (solo se ve la primera).
 */
const show = (index: number, first: boolean) =>
  ({ '--pd-show': `var(--pd-st${index}, ${first ? 1 : 0})` }) as CSSProperties;

/**
 * La nave: el momento de Piedra. Una escena fijada (`Scene`) en la que la
 * cámara avanza por tres arcos hasta el altar mientras pasan, en sus lápidas,
 * el día, la hora y el lugar.
 *
 * - En `cine` se fija y el scroll mueve la cámara: `Scene` da el avance y aquí
 *   se escriben la escala y la opacidad de cada arco (`archCamera`) y de cada
 *   parada (`stationOpacities`) como variables CSS. Solo `transform` y `opacity`.
 * - En `suave` y `minimo` no se fija: los tres arcos se ven en reposo, uno
 *   dentro del otro, y las paradas son una lista normal debajo.
 * - El texto está en el HTML desde el primer pintado y se lee completo sin
 *   JavaScript.
 */
export function Nave({ stations, title, labels }: NaveProps) {
  const level = useMotionLevel();
  const layerRef = useRef<HTMLDivElement>(null);
  const count = stations.length;

  const paint = (progress: number) => {
    const style = layerRef.current?.style;
    if (!style) return;
    archCamera(progress).forEach((arch, index) => {
      style.setProperty(`--pd-s${index + 1}`, String(arch.scale));
      style.setProperty(`--pd-o${index + 1}`, String(arch.opacity));
    });
    stationOpacities(count, progress).forEach((opacity, index) => {
      style.setProperty(`--pd-st${index}`, String(opacity));
    });
    style.setProperty('--pd-glow', String(altarGlow(progress)));
    style.setProperty('--pd-walk', progress.toFixed(3));
  };

  // Al dejar el nivel `cine` (interruptor "Animaciones"), los arcos vuelven a su reposo.
  useEffect(() => {
    if (level !== 'cine') return;
    const layer = layerRef.current;
    return () => {
      for (const name of VARIABLES) layer?.style.removeProperty(name);
    };
  }, [level, count]);

  return (
    <div id="pd-nave" className="pd-nave-wrap" data-section="nave" tabIndex={-1}>
      <Scene className="pd-nave" length={3} scrub={0.5} label={labels.label} onProgress={paint}>
        <SceneLayer depth={0}>
          <div ref={layerRef} className="pd-nave-stage">
            {/* La placa: el título del recorrido y su avance, como un instrumento. */}
            <div className="pd-nave-plate">
              <p className="pd-label">{labels.kicker}</p>
              <p className="pd-meter" aria-hidden="true">
                <span className="pd-meter-track" />
                {[1, 2, 3].map((value) => (
                  <span key={value}>{roman(value)}</span>
                ))}
              </p>
            </div>
            <div className="pd-nave-view" aria-hidden="true">
              <span className="pd-nave-glow" />
              <span className="pd-nave-floor" />
              <ArchWall rank={3} />
              <ArchWall rank={2} />
              <ArchWall rank={1} />
            </div>
            <div className="pd-nave-text">
              <ol className="pd-stations">
                {stations.map((station, index) => (
                  <li key={index} style={show(index, index === 0)}>
                    <span className="pd-numeral" aria-hidden="true">
                      {roman(index + 1)}
                    </span>
                    <span className="pd-label">{station.label}</span>
                    <span className="pd-station-value">{station.value}</span>
                    {station.detail ? (
                      <span className="pd-station-detail">{station.detail}</span>
                    ) : null}
                  </li>
                ))}
              </ol>
              <p className="pd-altar" style={show(count, false)}>
                <span className="pd-label">{labels.altar}</span>
                <span className="pd-altar-names">{title}</span>
              </p>
            </div>
          </div>
        </SceneLayer>
      </Scene>
    </div>
  );
}
