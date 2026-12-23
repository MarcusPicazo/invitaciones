'use client';

import { useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

import {
  isMotionLevel,
  MOTION_LEVELS,
  resolveMotionLevel,
  type MotionLevel,
} from '@/collections/_contract/motion-level';
import { usePrefersReducedMotion } from '@/collections/_runtime/environment';
import { Anchors, CineModeButton } from '@/collections/_runtime/motion-kit/Anchors';
import { Confirm } from '@/collections/_runtime/motion-kit/Confirm';
import type { ConfirmRitual } from '@/collections/_runtime/motion-kit/confirm.logic';
import { Cursor } from '@/collections/_runtime/motion-kit/Cursor';
import { Curtain, type CurtainHandle } from '@/collections/_runtime/motion-kit/Curtain';
import type { CurtainVariant } from '@/collections/_runtime/motion-kit/curtain.logic';
import { durationFor, EASINGS, type EasingName } from '@/collections/_runtime/motion-kit/easings';
import { FrameSequence } from '@/collections/_runtime/motion-kit/FrameSequence';
import { ImageTrail } from '@/collections/_runtime/motion-kit/ImageTrail';
import { Intro, type IntroVariant } from '@/collections/_runtime/motion-kit/Intro';
import { readHardwareHints, suggestLevel } from '@/collections/_runtime/motion-kit/level';
import { Magnetic } from '@/collections/_runtime/motion-kit/Magnetic';
import { MediaFrame } from '@/collections/_runtime/motion-kit/MediaFrame';
import { MotionLevelProvider, MotionToggle } from '@/collections/_runtime/motion-kit/MotionLevel';
import { ParticleMonogram } from '@/collections/_runtime/motion-kit/ParticleMonogram';
import { Particles, type ParticlesHandle } from '@/collections/_runtime/motion-kit/Particles';
import type { ParticleVariant } from '@/collections/_runtime/motion-kit/particles.logic';
import { Rail } from '@/collections/_runtime/motion-kit/Rail';
import { Scene, SceneLayer } from '@/collections/_runtime/motion-kit/Scene';
import { Sound, SoundToggle, useSound } from '@/collections/_runtime/motion-kit/Sound';
import { getSound } from '@/collections/_runtime/motion-kit/sound.logic';
import { SplitReveal } from '@/collections/_runtime/motion-kit/SplitReveal';
import { Stories } from '@/collections/_runtime/motion-kit/Stories';
import { Tilt } from '@/collections/_runtime/motion-kit/Tilt';
import { Track } from '@/collections/_runtime/motion-kit/Track';
import { useSmoothScroll } from '@/collections/_runtime/motion-kit/useSmoothScroll';

import { flowerFrame, photo, PHOTOS, tone } from './demo-assets';

import './demo.css';

/**
 * Demostración interna de motion-kit. No es producto: los rótulos van fijos en
 * español. Las colecciones, en cambio, pasan siempre sus textos traducidos.
 */

const noopSubscribe = () => () => {};
const readSearch = () => window.location.search;

const LEVEL_NAMES: Record<MotionLevel, string> = { cine: 'Cine', suave: 'Suave', minimo: 'Mínimo' };

function Card({
  id,
  title,
  note,
  children,
  flush = false,
}: {
  id: string;
  title: string;
  note: string;
  children: ReactNode;
  flush?: boolean;
}) {
  return (
    <section className="dk-card" id={`demo-${id}`} data-demo={id} data-mk-anchor="">
      <header className="dk-card-head">
        <h2>{title}</h2>
        <p>{note}</p>
      </header>
      <div className={flush ? 'dk-stage dk-stage-flush' : 'dk-stage'}>{children}</div>
    </section>
  );
}

export function MotionKitDemo() {
  const search = useSyncExternalStore(noopSubscribe, readSearch, () => '');
  const params = new URLSearchParams(search);
  const asked = params.get('level');
  const requested: MotionLevel = isMotionLevel(asked) ? asked : 'cine';
  const systemReduced = usePrefersReducedMotion();
  const [enabled, setEnabled] = useState(true);
  const level = resolveMotionLevel({
    requested,
    prefersReducedMotion: systemReduced || params.get('motion') === 'reduced',
    userDisabled: !enabled,
  });
  const control = useMemo(() => ({ enabled, setEnabled }), [enabled, setEnabled]);

  return (
    <MotionLevelProvider level={level} control={control}>
      <div
        className="dk"
        data-motion-level={level}
        data-motion={level === 'minimo' ? 'reduced' : 'full'}
      >
        <Demos level={level} requested={requested} />
      </div>
    </MotionLevelProvider>
  );
}

function Demos({ level, requested }: { level: MotionLevel; requested: MotionLevel }) {
  useSmoothScroll();
  const [anchors, setAnchors] = useState(false);
  const suggested = useSyncExternalStore(
    noopSubscribe,
    () => suggestLevel(readHardwareHints()),
    () => null,
  );

  return (
    <>
      <Cursor />
      <Anchors enabled={anchors} touch={false} />
      <header className="dk-top">
        <p className="dk-kicker">Página interna · etapa 2.5</p>
        <h1>motion-kit</h1>
        <p className="dk-lead">
          Una demo de cada módulo de la biblioteca de movimiento. Cambia el nivel para ver cómo se
          degrada cada uno.
        </p>
        <nav className="dk-levels" aria-label="Nivel de movimiento">
          {MOTION_LEVELS.map((option) => (
            <a
              key={option}
              className="dk-level"
              href={`?level=${option}`}
              aria-current={option === requested ? 'page' : undefined}
              data-level-link={option}
            >
              {LEVEL_NAMES[option]}
            </a>
          ))}
        </nav>
        <div className="dk-controls">
          <MotionToggle labels={{ label: 'Animaciones', on: 'ON', off: 'OFF' }} />
          <SoundToggle labels={{ label: 'Sonido', on: 'ON', off: 'OFF' }} />
          <CineModeButton labels={{ play: 'Modo Cine', stop: 'Detener' }} pause={1.5} />
        </div>
        <p className="dk-status">
          Nivel en uso: <strong data-testid="level">{level}</strong>
          {suggested ? (
            <>
              {' · '}Sugerido para este aparato: <strong>{suggested}</strong>
            </>
          ) : null}
        </p>
      </header>

      <main className="dk-main">
        <IntroDemo />
        <CurtainDemo />
        <SplitDemo />
        <SceneDemo />
        <RailDemo />
        <TrackDemo />
        <PointerDemo />
        <TrailDemo />
        <ParticlesDemo />
        <MonogramDemo />
        <MediaDemo />
        <SoundDemo />
        <FramesDemo />
        <StoriesDemo />
        <ConfirmDemo />
        <AnchorsDemo anchors={anchors} onChange={setAnchors} />
        <EasingsDemo level={level} />
      </main>
    </>
  );
}

/* ---------- Intro ---------- */

const INTRO_VARIANTS: IntroVariant[] = ['fade', 'rise', 'iris', 'curtain'];

function IntroDemo() {
  const [variant, setVariant] = useState<IntroVariant>('iris');
  const [run, setRun] = useState(0);
  const [entered, setEntered] = useState('');

  return (
    <Card
      id="intro"
      title="Intro"
      note="Pantalla de llegada con el nombre del invitado, entrar con o sin sonido, apertura que se salta con un toque y respaldo CSS a los 6 s."
    >
      <div className="dk-pick" role="group" aria-label="Variante de salida">
        {INTRO_VARIANTS.map((option) => (
          <button
            key={option}
            type="button"
            className="dk-chip"
            aria-pressed={option === variant}
            onClick={() => {
              setVariant(option);
              setRun((value) => value + 1);
              setEntered('');
            }}
          >
            {option}
          </button>
        ))}
      </div>
      <div className="dk-box dk-box-tall">
        <div className="dk-behind">
          <p className="dk-serif">Ana &amp; Mateo</p>
          <p>El contenido ya estaba aquí, debajo de la apertura.</p>
          <p data-testid="intro-result">{entered}</p>
        </div>
        <Intro
          key={run}
          contained
          variant={variant}
          duration={3}
          greeting="Con cariño para"
          guestName="Familia Rodríguez"
          sound={getSound()}
          labels={{
            title: 'Bienvenida',
            enterWithSound: 'Entrar con sonido',
            enterSilent: 'Entrar sin sonido',
            skip: 'Saltar',
          }}
          onEnter={({ sound }) => setEntered(sound ? 'Entró con sonido.' : 'Entró sin sonido.')}
        >
          <p className="dk-serif dk-intro-mark">A · M</p>
        </Intro>
      </div>
    </Card>
  );
}

/* ---------- Curtain ---------- */

const CURTAINS: CurtainVariant[] = ['bands', 'iris', 'diagonal', 'shape'];
const PETAL = 'M50 10 C72 28 78 58 50 90 C22 58 28 28 50 10 Z';
const CHAPTERS = ['Capítulo I · La ceremonia', 'Capítulo II · La cena', 'Capítulo III · El baile'];

function CurtainDemo() {
  const refs = useRef<Partial<Record<CurtainVariant, CurtainHandle | null>>>({});
  const page = useRef<CurtainHandle>(null);
  const [chapter, setChapter] = useState(0);
  const next = () => setChapter((value) => (value + 1) % CHAPTERS.length);

  return (
    <Card
      id="curtain"
      title="Curtain"
      note="Transición entre secciones o piezas: bandas, iris, barrido diagonal o una forma SVG de la colección. View Transitions donde existe; clip-path como respaldo."
    >
      <div className="dk-pick" role="group" aria-label="Variante de cortina">
        {CURTAINS.map((variant) => (
          <button
            key={variant}
            type="button"
            className="dk-chip"
            data-curtain={variant}
            onClick={() => void refs.current[variant]?.run(next)}
          >
            {variant}
          </button>
        ))}
        <button
          type="button"
          className="dk-chip"
          data-curtain="page"
          onClick={() => void page.current?.run(next)}
        >
          página completa
        </button>
      </div>
      <div className="dk-box">
        <p className="dk-serif" data-testid="curtain-chapter">
          {CHAPTERS[chapter]}
        </p>
        {CURTAINS.map((variant) => (
          <Curtain
            key={variant}
            ref={(handle) => {
              refs.current[variant] = handle;
            }}
            contained
            variant={variant}
            shape={PETAL}
            shapeScale={14}
          />
        ))}
      </div>
      <Curtain ref={page} variant="iris" />
    </Card>
  );
}

/* ---------- SplitReveal ---------- */

function SplitDemo() {
  return (
    <Card
      id="split"
      title="SplitReveal"
      note="Texto que se arma por letras, palabras o líneas al entrar en pantalla. Está completo en el HTML y se lee entero con lector de pantalla."
    >
      <SplitReveal
        as="h3"
        by="chars"
        whenVisible="play"
        className="dk-serif dk-big"
        text="Nos casamos"
      />
      <SplitReveal
        by="lines"
        mask
        once
        whenVisible="play"
        className="dk-copy"
        text="Queremos que nos acompañes en el día más importante de nuestra historia. Habrá música, cena bajo las estrellas y un vals que llevamos meses ensayando."
      />
      <SplitReveal
        by="words"
        scramble
        once
        whenVisible="play"
        className="dk-mono"
        text="SÁBADO 14 DE MARZO · 17:00 H"
      />
    </Card>
  );
}

/* ---------- Scene ---------- */

function SceneDemo() {
  return (
    <Card
      id="scene"
      title="Scene"
      note="Sección fijada con scrub: tres capas en parallax de profundidad y un acercamiento de cámara. En mínimo es una sección normal."
      flush
    >
      <Scene length={2.2} travel={220} dolly={0.35} className="dk-scene">
        <SceneLayer depth={0} decorative className="dk-layer-sky" />
        <SceneLayer depth={0.35} decorative>
          <svg className="dk-arch" viewBox="0 0 400 400" focusable="false">
            <path d="M60 400 V190 a140 140 0 0 1 280 0 V400" />
          </svg>
        </SceneLayer>
        <SceneLayer depth={0.7}>
          <p className="dk-serif dk-big">Hacienda San Gabriel</p>
        </SceneLayer>
        <SceneLayer depth={1} decorative>
          <svg className="dk-arch dk-arch-front" viewBox="0 0 400 400" focusable="false">
            <path d="M10 400 V170 a190 190 0 0 1 380 0 V400" />
          </svg>
        </SceneLayer>
      </Scene>
    </Card>
  );
}

/* ---------- Rail ---------- */

const STORY = [
  {
    id: 'dk-2019',
    label: '2019 · Nos conocimos',
    text: 'Una fila larga, un café frío y la primera plática.',
  },
  {
    id: 'dk-2021',
    label: '2021 · El primer viaje',
    text: 'Oaxaca, ocho días y un mapa que nunca usamos.',
  },
  {
    id: 'dk-2024',
    label: '2024 · La pregunta',
    text: 'Fue en la azotea, con todas las luces de la ciudad.',
  },
  { id: 'dk-2027', label: '2027 · La boda', text: 'Y aquí estamos, invitándote a celebrarlo.' },
];

function RailDemo() {
  return (
    <Card
      id="rail"
      title="Rail"
      note="Barra de progreso vertical con capítulos. Son enlaces normales; con JavaScript marca el capítulo en curso y se llena con el scroll."
    >
      <div className="dk-rail-layout">
        <Rail
          className="dk-rail"
          chapters={STORY}
          labels={{ nav: 'Capítulos de nuestra historia' }}
        />
        <div className="dk-rail-story">
          {STORY.map((chapter) => (
            <article key={chapter.id} id={chapter.id} className="dk-chapter">
              <h3 className="dk-serif">{chapter.label}</h3>
              <p>{chapter.text}</p>
            </article>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ---------- Track ---------- */

const COURT = ['Valeria', 'Regina', 'Emilio', 'Sofía', 'Diego', 'Camila', 'Leonardo', 'Renata'];

function TrackDemo() {
  return (
    <Card
      id="track"
      title="Track"
      note="Pista horizontal: carrusel nativo con scroll-snap (el dedo arrastra con inercia), arrastre con ratón e inercia en escritorio y fijado opcional con el scroll."
      flush
    >
      <Track labels={{ region: 'Corte de honor' }} className="dk-track">
        {COURT.map((name, index) => (
          <article key={name} className="dk-person">
            {/* eslint-disable-next-line @next/next/no-img-element -- demo interna con imágenes generadas */}
            <img src={photo(index)} alt="" width={240} height={300} draggable={false} />
            <h3>{name}</h3>
          </article>
        ))}
      </Track>
    </Card>
  );
}

/* ---------- Magnetic, Cursor, Tilt ---------- */

function PointerDemo() {
  return (
    <Card
      id="pointer"
      title="Magnetic, Cursor y Tilt"
      note="Botones magnéticos y cursor propio solo con puntero fino. Tilt sigue al ratón en escritorio y al giroscopio en móvil (en iOS pide permiso con un toque)."
    >
      <div className="dk-row">
        <Magnetic>
          <button type="button" className="mk-btn" data-mk-cursor="link">
            Ver el itinerario
          </button>
        </Magnetic>
        <Magnetic strength={0.5}>
          <button type="button" className="mk-btn" data-mk-cursor="link">
            Cómo llegar
          </button>
        </Magnetic>
      </div>
      <Tilt className="dk-tilt" max={16}>
        <div className="dk-tilt-card">
          <span className="dk-tilt-crown" aria-hidden="true" />
          <p className="dk-serif">Valentina</p>
          <p className="dk-mono">MIS XV AÑOS</p>
        </div>
      </Tilt>
    </Card>
  );
}

/* ---------- ImageTrail ---------- */

function TrailDemo() {
  return (
    <Card
      id="trail"
      title="ImageTrail"
      note="Estela de fotos que sigue al dedo o al cursor. Un pool fijo de 12 imágenes recicladas; solo transform y opacity."
      flush
    >
      <ImageTrail images={PHOTOS} className="dk-trail">
        <p className="dk-serif dk-big">Nuestra historia</p>
        <p>Pasa el dedo o el cursor por aquí.</p>
      </ImageTrail>
    </Card>
  );
}

/* ---------- Particles ---------- */

const VARIANTS: ParticleVariant[] = ['petals', 'fireflies', 'stars', 'confetti', 'bubbles'];
const PARTICLE_COLORS = ['#e8b4b8', '#f3d9b1', '#d9a441', '#f3ece1'];

function ParticlesDemo() {
  const [variant, setVariant] = useState<ParticleVariant>('petals');
  const particles = useRef<ParticlesHandle>(null);

  return (
    <Card
      id="particles"
      title="Particles"
      note="Canvas 2D con presupuesto (máximo 300 partículas en móvil), pausa fuera de pantalla y reacción al toque. En mínimo no se pinta."
      flush
    >
      <div className="dk-pick dk-pick-pad" role="group" aria-label="Variante de partículas">
        {VARIANTS.map((option) => (
          <button
            key={option}
            type="button"
            className="dk-chip"
            aria-pressed={option === variant}
            onClick={() => setVariant(option)}
          >
            {option}
          </button>
        ))}
        <button
          type="button"
          className="dk-chip"
          data-burst=""
          onClick={() => particles.current?.burst()}
        >
          estallido
        </button>
      </div>
      <div className="dk-box dk-box-tall dk-night">
        <Particles ref={particles} variant={variant} colors={PARTICLE_COLORS} />
        <p className="dk-serif dk-big dk-over">Celebremos</p>
      </div>
    </Card>
  );
}

function MonogramDemo() {
  const [formed, setFormed] = useState(true);
  return (
    <Card
      id="monogram"
      title="ParticleMonogram"
      note="Partículas que se juntan para formar el monograma, con más brillo cuanto más rápido van (máximo 3 000 puntos en móvil). Sin canvas se ve el texto normal."
    >
      <button
        type="button"
        className="dk-chip"
        aria-pressed={formed}
        onClick={() => setFormed((value) => !value)}
      >
        {formed ? 'dispersar' : 'formar'}
      </button>
      <ParticleMonogram text="A & M" formed={formed} className="dk-monogram dk-serif">
        <p className="dk-monogram-text">A &amp; M</p>
      </ParticleMonogram>
    </Card>
  );
}

/* ---------- MediaFrame ---------- */

function MediaDemo() {
  return (
    <Card
      id="media"
      title="MediaFrame"
      note="Foto o video del cliente con carga diferida y recorte por punto focal. El video solo arranca en pantalla; con datos lentos o en mínimo queda el poster. Sin medio, el arte de la colección."
    >
      <div className="dk-media-grid">
        <figure>
          <MediaFrame
            aspect="4 / 5"
            fallback={null}
            media={{
              kind: 'image',
              src: photo(2, true),
              alt: 'Retrato de muestra',
              focal: { x: 0.5, y: 0.1 },
            }}
          />
          <figcaption>Foto · foco arriba</figcaption>
        </figure>
        <figure>
          <MediaFrame
            aspect="4 / 5"
            fallback={null}
            media={{
              kind: 'image',
              src: photo(2, true),
              alt: 'Retrato de muestra',
              focal: { x: 0.5, y: 0.9 },
            }}
          />
          <figcaption>Foto · foco abajo</figcaption>
        </figure>
        <figure>
          <MediaFrame
            aspect="4 / 5"
            fallback={null}
            media={{
              kind: 'video',
              src: '/dev/motion-kit/loop.webm',
              poster: photo(5),
              alt: 'Video de muestra',
            }}
          />
          <figcaption>Video · muted, loop</figcaption>
        </figure>
        <figure>
          <MediaFrame
            aspect="4 / 5"
            media={null}
            fallback={
              <div className="dk-fallback">
                <span className="dk-serif">A · M</span>
              </div>
            }
          />
          <figcaption>Sin medio · arte de la colección</figcaption>
        </figure>
      </div>
    </Card>
  );
}

/* ---------- Sound ---------- */

function SoundDemo() {
  const { unlocked, muted, sound } = useSound();
  const music = useSyncExternalStore(
    noopSubscribe,
    () => tone('music'),
    () => null,
  );
  return (
    <Card
      id="sound"
      title="Sound"
      note="Siempre opt-in: nada suena hasta que el invitado entra con sonido o prende el botón. La elección se recuerda."
    >
      <Sound music={music} volume={0.25} />
      <div className="dk-row">
        <SoundToggle labels={{ label: 'Sonido', on: 'ON', off: 'OFF' }} />
        <button type="button" className="mk-btn" onClick={() => sound.cue(tone('cue'))}>
          Tocar un cue
        </button>
      </div>
      <p data-testid="sound-state">
        {unlocked
          ? muted
            ? 'Desbloqueado, en silencio.'
            : 'Desbloqueado, con sonido.'
          : 'Bloqueado: aún no hay gesto.'}
      </p>
    </Card>
  );
}

/* ---------- FrameSequence ---------- */

const FRAME_COUNT = 36;

function FramesDemo() {
  return (
    <Card
      id="frames"
      title="FrameSequence"
      note="Secuencia de cuadros que avanza con el scroll en un canvas fijado, con precarga por rangos. En mínimo o con datos lentos, solo el poster."
      flush
    >
      <FrameSequence
        count={FRAME_COUNT}
        src={flowerFrame}
        poster={flowerFrame(FRAME_COUNT - 1)}
        alt="Flor ilustrada"
        width={480}
        height={480}
        length={2.4}
        fit="contain"
        className="dk-frames"
      >
        <p className="dk-serif dk-big dk-frames-text">Pétalos</p>
      </FrameSequence>
    </Card>
  );
}

/* ---------- Stories ---------- */

const CARDS = [
  { title: 'Estás invitado', text: 'Toca a la derecha para seguir.' },
  { title: 'Sábado 14 de marzo', text: 'A las cinco de la tarde.' },
  { title: 'Hacienda San Gabriel', text: 'Cuernavaca, Morelos.' },
  { title: '¿Nos acompañas?', text: 'Confirma tu asistencia antes del 1 de marzo.' },
];

function StoriesDemo() {
  return (
    <Card
      id="stories"
      title="Stories"
      note="Tarjetas con toque a la derecha o a la izquierda, barra de progreso y teclado. Por debajo es un carrusel nativo: sin JavaScript se desliza."
      flush
    >
      <Stories
        className="dk-stories"
        autoAdvance={5}
        labels={{
          region: 'Invitación en historias',
          next: 'Siguiente',
          previous: 'Anterior',
          position: (current, total) => `${current} de ${total}`,
        }}
      >
        {CARDS.map((card, index) => (
          <div key={card.title} className="dk-story" data-tone={index % 2}>
            <h3 className="dk-serif dk-big">{card.title}</h3>
            <p>{card.text}</p>
          </div>
        ))}
      </Stories>
    </Card>
  );
}

/* ---------- Confirm ---------- */

const RITUALS: Array<{ ritual: ConfirmRitual; hint: string; art: ReactNode }> = [
  { ritual: 'hold', hint: 'Mantén presionado', art: <span className="dk-serif">Sí</span> },
  { ritual: 'stamp', hint: 'Toca para sellar', art: <span className="dk-serif">A·M</span> },
  {
    ritual: 'ticket',
    hint: 'Rasga el boleto o tócalo',
    art: <span className="dk-mono">ADMITE 2</span>,
  },
  {
    ritual: 'star',
    hint: 'Toca para encender tu estrella',
    art: (
      <svg className="dk-star" viewBox="0 0 100 100" focusable="false">
        <path d="M50 6 61 39 96 39 68 60 78 94 50 73 22 94 32 60 4 39 39 39Z" />
      </svg>
    ),
  },
];

function ConfirmDemo() {
  const [confirmed, setConfirmed] = useState<ConfirmRitual[]>([]);
  const [run, setRun] = useState(0);
  return (
    <Card
      id="confirm"
      title="Confirm"
      note="Cuatro rituales de confirmación intercambiables. Todos son botones reales: funcionan con un toque o con teclado y no dependen de la animación."
    >
      <div className="dk-confirm-grid" key={run}>
        {RITUALS.map(({ ritual, hint, art }) => (
          <Confirm
            key={ritual}
            ritual={ritual}
            labels={{
              action: 'Confirmar asistencia',
              hint,
              quick: 'Confirmar con un toque',
              done: '¡Confirmado!',
            }}
            onConfirm={() => setConfirmed((list) => [...list, ritual])}
          >
            {art}
          </Confirm>
        ))}
      </div>
      <p data-testid="confirm-result">
        Confirmados: {confirmed.length ? confirmed.join(', ') : 'ninguno'}
      </p>
      <button
        type="button"
        className="dk-chip"
        onClick={() => {
          setConfirmed([]);
          setRun((value) => value + 1);
        }}
      >
        reiniciar
      </button>
    </Card>
  );
}

/* ---------- Anchors ---------- */

function AnchorsDemo({ anchors, onChange }: { anchors: boolean; onChange: (on: boolean) => void }) {
  return (
    <Card
      id="anchors"
      title="Anchors"
      note="Aterrizaje suave en el ancla más cercana al soltar el scroll, y modo Cine: la página se recorre sola con pausas y se detiene al tocar. Necesitan Lenis, así que no existen en mínimo."
    >
      <label className="dk-check">
        <input
          type="checkbox"
          checked={anchors}
          onChange={(event) => onChange(event.target.checked)}
        />
        Aterrizar en cada tarjeta de esta página
      </label>
      <p>El botón «Modo Cine» está arriba, junto al interruptor de animaciones.</p>
    </Card>
  );
}

/* ---------- Easings ---------- */

function EasingsDemo({ level }: { level: MotionLevel }) {
  const [played, setPlayed] = useState(false);
  return (
    <Card
      id="easings"
      title="Easings y duraciones"
      note="Tres curvas de la casa y una duración base de 0.6 s que cada nivel acorta."
    >
      <button
        type="button"
        className="dk-chip"
        aria-pressed={played}
        onClick={() => setPlayed((value) => !value)}
      >
        reproducir
      </button>
      <ul className="dk-easings" data-played={played ? '' : undefined}>
        {(Object.keys(EASINGS) as EasingName[]).map((name) => (
          <li key={name}>
            <span className="dk-mono">{name}</span>
            <span className="dk-ease-lane">
              <span
                className="dk-ease-run"
                style={{
                  transitionTimingFunction: EASINGS[name],
                  transitionDuration: `${durationFor(level, 1.2)}s`,
                }}
              >
                <span className="dk-ease-dot" />
              </span>
            </span>
            <code>{EASINGS[name]}</code>
          </li>
        ))}
      </ul>
      <table className="dk-table">
        <caption>Duración de una animación de 0.6 s en cada nivel</caption>
        <thead>
          <tr>
            {MOTION_LEVELS.map((option) => (
              <th key={option} scope="col">
                {LEVEL_NAMES[option]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {MOTION_LEVELS.map((option) => (
              <td key={option}>{durationFor(option)} s</td>
            ))}
          </tr>
        </tbody>
      </table>
    </Card>
  );
}
