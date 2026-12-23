// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MOTION_LEVELS } from '../../_contract/motion-level';

import { Anchors, CineModeButton } from './Anchors';
import { Confirm } from './Confirm';
import { Cursor } from './Cursor';
import { Curtain } from './Curtain';
import { FrameSequence } from './FrameSequence';
import { ImageTrail } from './ImageTrail';
import { Intro } from './Intro';
import { readHardwareHints } from './level';
import { Magnetic } from './Magnetic';
import { MediaFrame } from './MediaFrame';
import { MotionLevelProvider, MotionToggle } from './MotionLevel';
import { ParticleMonogram } from './ParticleMonogram';
import { Particles } from './Particles';
import { Rail } from './Rail';
import { Scene, SceneLayer } from './Scene';
import { acquireSmoothScroll, scrollToTarget } from './scroll';
import { Sound, SoundToggle } from './Sound';
import { SplitReveal } from './SplitReveal';
import { Stories } from './Stories';
import { Tilt } from './Tilt';
import { Track } from './Track';

/**
 * En el servidor no existe `window`: si algún módulo lo tocara al pintar, esta
 * prueba (que corre en Node, sin jsdom) fallaría.
 */
describe('motion-kit en el servidor', () => {
  it.each(MOTION_LEVELS)('se pinta en %s con todo el contenido en el HTML', (level) => {
    expect(typeof window).toBe('undefined');
    const html = renderToString(
      <MotionLevelProvider level={level} control={{ enabled: true, setEnabled: () => {} }}>
        <MotionToggle labels={{ label: 'Animaciones', on: 'ON', off: 'OFF' }} />
        <SoundToggle labels={{ label: 'Sonido', on: 'ON', off: 'OFF' }} />
        <Sound music="/vals.mp3" />
        <Anchors />
        <CineModeButton labels={{ play: 'Modo Cine', stop: 'Detener' }} />
        <Intro
          labels={{
            title: 'Bienvenida',
            enterWithSound: 'Con sonido',
            enterSilent: 'Sin sonido',
            skip: 'Saltar',
          }}
          guestName="Familia Rodríguez"
        >
          Monograma
        </Intro>
        <Curtain variant="iris" />
        <SplitReveal text="Nos casamos" />
        <Scene>
          <SceneLayer depth={1}>Primer plano</SceneLayer>
        </Scene>
        <Rail chapters={[{ id: 'a', label: 'Capítulo uno' }]} labels={{ nav: 'Capítulos' }} />
        <Track labels={{ region: 'Corte de honor' }}>
          <p>Valeria</p>
        </Track>
        <Magnetic>
          <a href="#x">Imán</a>
        </Magnetic>
        <Cursor />
        <Tilt>Corona</Tilt>
        <ImageTrail images={['/a.jpg']}>Nuestra historia</ImageTrail>
        <Particles variant="stars" />
        <ParticleMonogram text="A & M">Iniciales</ParticleMonogram>
        <MediaFrame fallback={<span>Arte de la colección</span>} />
        <MediaFrame fallback={null} media={{ kind: 'image', src: '/foto.jpg', alt: 'Retrato' }} />
        <FrameSequence
          count={4}
          src={(index) => `/f${index}.webp`}
          poster="/f0.webp"
          width={4}
          height={4}
        >
          Flor
        </FrameSequence>
        <Stories
          labels={{
            region: 'Historias',
            next: 'Siguiente',
            previous: 'Anterior',
            position: (a, b) => `${a} de ${b}`,
          }}
        >
          <p>Tarjeta uno</p>
          <p>Tarjeta dos</p>
        </Stories>
        <Confirm
          ritual="stamp"
          labels={{ action: 'Confirmar asistencia', quick: 'Un toque', done: 'Listo' }}
          onConfirm={() => {}}
        />
      </MotionLevelProvider>,
    );

    for (const text of [
      'Familia Rodríguez',
      'Monograma',
      'Nos casamos',
      'Primer plano',
      'Capítulo uno',
      'Valeria',
      'Nuestra historia',
      'Iniciales',
      'Arte de la colección',
      'Flor',
      'Tarjeta uno',
      'Tarjeta dos',
      'Confirmar asistencia',
    ]) {
      expect(html).toContain(text);
    }
    expect(html).toContain(`data-mk-level="${level}"`);
    // El cursor propio y el modo Cine dependen del aparato: nunca salen del servidor en mínimo.
    expect(html.includes('mk-cursor')).toBe(false);
    expect(html.includes('<canvas')).toBe(level !== 'minimo');
    expect(html.includes('Modo Cine')).toBe(level !== 'minimo');
  });

  it('las utilidades de navegador no hacen nada en el servidor', () => {
    expect(readHardwareHints()).toEqual({});
    expect(() => acquireSmoothScroll('cine')()).not.toThrow();
    expect(() => scrollToTarget(100)).not.toThrow();
  });
});
