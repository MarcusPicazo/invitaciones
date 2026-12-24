'use client';

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';

import { mediaForSlot, resolveSections } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { MediaItem } from '../_contract/schema';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { BigWord } from '../_runtime/motion-kit/BigWord';
import { useCurtain } from '../_runtime/motion-kit/Curtain';
import { clamp } from '../_runtime/motion-kit/easings';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import type { MediaItem as FrameMedia } from '../_runtime/motion-kit/mediaFrame.logic';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';
import { Pinned, type PinnedHandler } from '../_runtime/motion-kit/Pinned';

import { CoverArt, Monogram, PlaceArt, StoryArt } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { coverPose, poseStyle, safeFocal } from './motion';
import { BigDate, BrushCurtain, Cut, Dial, Paper, Scrub, Veil, type Tone } from './scenes';
import {
  ChapterHead,
  initialsOf,
  LanguageButton,
  Lines,
  MotionSwitch,
  Names,
  numericDate,
  useVeloMotion,
  Words,
} from './shared';

import './theme.css';
import './site.css';

/** Nuestras ilustraciones de muestra son SVG en línea: así se reconocen para etiquetarlas. */
const isSample = (media: MediaItem | undefined) =>
  Boolean(media?.src.startsWith('data:image/svg+xml'));

/** Un medio del evento como lo pide `MediaFrame` (los audios no se pintan). */
const frameMedia = (media: MediaItem | undefined, alt: string): FrameMedia | undefined =>
  media && media.kind !== 'audio' ? { ...media, kind: media.kind, alt } : undefined;

/** Posturas del velo en cada capítulo de la página. */
const VEIL = {
  cover: { x: 10, y: 46, rotate: 86, opacity: 0.9 },
  date: { x: 50, y: 92, scale: 1.2, rotate: -5, opacity: 0.75 },
  countdown: { x: 50, y: 50, scale: 1.5, rotate: -22, opacity: 0.3 },
  venues: { x: 50, y: 50, scale: 1.5, rotate: -58, opacity: 0.45 },
  story: { x: 50, y: 8, scale: 1.3, rotate: 3, opacity: 0.32 },
  schedule: { x: 98, y: 55, scale: 0.9, rotate: 84, opacity: 0.8 },
  dressCode: { x: 50, y: 52, scale: 1.7, rotate: -14, opacity: 0.55 },
  lodging: { x: 8, y: 50, rotate: 94, opacity: 0.8 },
  gifts: { x: 50, y: 10, scale: 1.1, rotate: -3, opacity: 0.8 },
  notes: { x: 92, y: 50, scale: 0.9, rotate: 84, opacity: 0.7 },
  closing: { x: 50, y: 80, scale: 1.6, rotate: 8, opacity: 0.4 },
  more: { x: 50, y: 94, scale: 1.1, rotate: -2, opacity: 0.7 },
} as const;

/**
 * Color y composición del título de cada capítulo. `look` cambia la apertura
 * para que no abran todos igual (ver "El brochazo" en `theme.css`): `top` y
 * `low` suben el título y el contenido entra con él (la cifra, enorme, queda
 * cortada por un margen, detrás); `side` la saca por la izquierda; `behind` la
 * pone detrás del título.
 */
const LOOK: Record<
  string,
  { tone: Tone; align: 'left' | 'right' | 'center'; look?: 'top' | 'low' | 'side' | 'behind' }
> = {
  countdown: { tone: 'ink', align: 'center' },
  venues: { tone: 'soft', align: 'left' },
  story: { tone: 'ink', align: 'center' },
  schedule: { tone: 'bg', align: 'left', look: 'top' },
  dressCode: { tone: 'paint', align: 'center' },
  lodging: { tone: 'bg', align: 'right', look: 'side' },
  gifts: { tone: 'soft', align: 'center', look: 'behind' },
  notes: { tone: 'bg', align: 'left', look: 'low' },
  closing: { tone: 'ink', align: 'center' },
};
/** Si dos capítulos vecinos quedaran del mismo color, el segundo toma este otro. */
const OTHER: Record<Tone, Tone> = { bg: 'soft', soft: 'bg', ink: 'paint', paint: 'soft' };

interface ChapterStep {
  id: string;
  tone: Tone;
  align: 'left' | 'right' | 'center';
  look: string | undefined;
  /** Lugar del capítulo en la página (1, 2, 3…): ordena las capas. */
  order: number;
  /** Color del capítulo anterior. */
  from: Tone;
  /** El capítulo anterior termina en una escena fijada. */
  hold: boolean;
}

/**
 * El plan de capítulos después de la portada: de qué color llega cada uno y
 * cómo termina el anterior (para su brochazo). `end` es cómo termina el último.
 */
function planChapters(ids: readonly string[], pinned: Readonly<Record<string, boolean>>) {
  const plan: ChapterStep[] = [];
  let end: { tone: Tone; pinned: boolean } = { tone: 'bg', pinned: true };
  for (const id of ids) {
    const look = LOOK[id] ?? { tone: 'bg' as const, align: 'left' as const };
    const tone = look.tone === end.tone ? OTHER[look.tone] : look.tone;
    plan.push({
      id,
      tone,
      align: look.align,
      look: look.look,
      order: plan.length + 1,
      from: end.tone,
      hold: end.pinned,
    });
    end = { tone, pinned: Boolean(pinned[id]) };
  }
  return { plan, end };
}

/** Pares tipográficos cuya familia de títulos tiene eje de peso. */
const VARIABLE_PAIRS = new Set(['editorial', 'romantica']);
/** Con más cuadros que estos, la historia no se fija. */
const STORY_PIN_MAX = 6;
/** Con más ideas de regalo que estas (o sin frase de entrada), los regalos no se fijan. */
const GIFTS_PIN_MAX = 2;
/** Pantallas de la escena de los regalos: la cita, los papeles y el brochazo que la cubre. */
const GIFTS_LENGTH = 2.5;

/** Tramos de la portada, en pantallas: lo que tarda en crecer y en encogerse. */
const GROW = { from: 0.14, to: 1.1 };
/** Pantallas de scroll en las que el velo de la portada termina de levantarse. */
const LIFT = 0.17;
const SHRINK = 0.72;
const HERO_LENGTH = 1.7;

/**
 * Pieza 2: página del evento de Velo, por escenas (ver `GUION.md`).
 *
 * La portada (foto o video del anfitrión) empieza como una ventana ladeada
 * bajo su velo, crece a sangre y luego se encoge a una miniatura que acompaña
 * mientras se arma la fecha gigante y cae la cuenta regresiva. Cada capítulo
 * llega pintado por un brochazo (`Cut`) con su título dentro; la historia se
 * cuenta en cuadros de tres capas que pasan de lado. Un solo control flotante,
 * el índice, salta entre capítulos con una cortina de pincelada.
 */
export default function EventSite(props: PieceProps) {
  const { data, locale, links, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const motion = motionFromProps(props);
  const { level } = motion;
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const { ref: curtainRef, play: playCurtain } = useCurtain();
  const [indexOpen, setIndexOpen] = useState(false);
  const initials = initialsOf(view);
  const { story, schedule, dressCode, lodging, gifts, notes, closing, countdown } = data.sections;

  useVeloMotion(rootRef, level, [locale]);

  // El índice se cierra con Escape.
  useEffect(() => {
    if (!indexOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIndexOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [indexOpen]);

  const cover = mediaForSlot(manifest, data.appearance, 'cover')[0];
  const storyMedia = mediaForSlot(manifest, data.appearance, 'story');
  const mediaLabels = { play: kit('media.play'), pause: kit('media.pause') };
  const focal = safeFocal(cover && cover.kind !== 'audio' ? cover.focal : undefined);
  const longDate = view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const variableType = VARIABLE_PAIRS.has(data.appearance.fontPair ?? manifest.defaultFontPair);

  // Qué secciones tienen algo que pintar, en el orden que eligió el anfitrión.
  const has: Record<string, boolean> = {
    hero: true,
    countdown: countdown.enabled,
    venues: data.venues.length > 0,
    story: story.enabled && story.milestones.length > 0,
    schedule: schedule.enabled && schedule.items.length > 0,
    dressCode:
      dressCode.enabled && Boolean(view.text(dressCode.code) || view.text(dressCode.detail)),
    lodging: lodging.enabled && lodging.items.length > 0,
    gifts: gifts.enabled && gifts.items.length > 0,
    notes: notes.enabled && notes.items.length > 0,
    closing: closing.enabled && Boolean(view.text(closing.message) || view.text(closing.signature)),
  };
  const shown = resolveSections(manifest, data.appearance)
    .filter((section) => section.visible && has[section.id])
    .map((section) => section.id);

  const titles: Record<string, string> = {
    countdown: t('countdown.title'),
    venues: view.text(data.sections.venues.heading) || t('venues.title'),
    story: view.text(story.heading) || t('story.title'),
    schedule: view.text(schedule.heading) || t('schedule.title'),
    dressCode: view.text(dressCode.heading) || t('dressCode.title'),
    lodging: view.text(lodging.heading) || t('lodging.title'),
    gifts: view.text(gifts.heading) || t('gifts.title'),
    notes: view.text(notes.heading) || t('notes.title'),
    closing: t('closing.title'),
  };
  const intros: Record<string, string> = {
    venues: view.text(data.sections.venues.note),
    story: view.text(story.intro),
    lodging: view.text(lodging.intro),
  };
  // Capítulos numerados: todo menos la portada y la cuenta regresiva.
  const chapters = shown.filter((id) => id !== 'hero' && id !== 'countdown');
  const numberOf = (id: string) =>
    view.number(chapters.indexOf(id) + 1, { minimumIntegerDigits: 2 });

  // La cuenta regresiva vive en la escena de la fecha si va justo después de la
  // portada (lo normal); si el anfitrión la movió, es un capítulo en su sitio.
  const afterHero = shown.filter((id) => id !== 'hero');
  const countInDate = afterHero[0] === 'countdown';
  const rest = countInDate ? afterHero.slice(1) : afterHero;
  const dateLength = countInDate ? 3.1 : 2;
  const storyPinned = story.milestones.length <= STORY_PIN_MAX;
  // El último cuadro crece un poco mientras espera y enseguida lo cubre el brochazo.
  const storyLength = 1.1 * (story.milestones.length - 0.5) + 0.7;
  const giftsIntro = view.text(gifts.intro);
  const giftsPinned = Boolean(giftsIntro) && gifts.items.length <= GIFTS_PIN_MAX;

  const { plan, end } = planChapters(rest, { story: storyPinned, gifts: giftsPinned });
  const orderOf = (id: string) => plan.find((step) => step.id === id)?.order ?? 0;
  // La portada de muestra es arte de la colección: se pinta con la paleta del evento.
  const sampleCover = isSample(cover);
  const endTone: Tone = end.tone === 'bg' ? 'soft' : 'bg';

  // ── La portada: ventana → a sangre → miniatura ──
  // Dos escenas fijadas avisan de su avance; aquí se convierten en una postura.
  const acts = useRef({ grow: 0, shrink: 0, growPinned: false, shrinkPinned: false });
  const pose = () => {
    const zone = zoneRef.current;
    const box = coverRef.current;
    if (!zone || !box) return;
    const state = acts.current;
    if (!state.growPinned || !state.shrinkPinned) {
      // Alguna de las dos escenas va en flujo normal: la portada es una figura más.
      zone.dataset.flow = '';
      box.style.removeProperty('transform');
      box.style.removeProperty('clip-path');
      zone.style.removeProperty('--vl-bleed');
      zone.style.removeProperty('--vl-lift');
      delete zone.dataset.cover;
      return;
    }
    delete zone.dataset.flow;
    const viewport = { width: box.clientWidth, height: box.clientHeight };
    if (viewport.width === 0 || viewport.height === 0) return;
    const grow = clamp((state.grow * HERO_LENGTH - GROW.from) / (GROW.to - GROW.from));
    const shrink = clamp((state.shrink * dateLength) / SHRINK);
    const style = poseStyle(
      coverPose(grow, shrink, viewport, focal, {
        margin: 14,
        bottom: Math.max(0, viewport.height - window.innerHeight),
      }),
    );
    box.style.transform = style.transform;
    box.style.clipPath = style.clipPath;
    // La etiqueta con los nombres solo se lee con la foto a sangre.
    zone.style.setProperty(
      '--vl-bleed',
      (clamp((grow - 0.86) * 8) * clamp(1 - shrink * 5)).toFixed(3),
    );
    // En reposo (arriba del todo) la foto espera bajo su velo; al primer gesto se descubre.
    const scrolled = state.grow * HERO_LENGTH;
    zone.style.setProperty('--vl-lift', clamp(scrolled / LIFT).toFixed(3));
    zone.dataset.cover =
      state.shrink >= 1 ? 'gone' : shrink > 0 ? 'pip' : scrolled > 0.004 ? 'grow' : 'rest';
  };

  const onGrow: PinnedHandler = (progress, { pinned }) => {
    acts.current.grow = progress;
    acts.current.growPinned = pinned;
    pose();
  };
  const onShrink: PinnedHandler = (progress, { pinned }) => {
    acts.current.shrink = progress;
    acts.current.shrinkPinned = pinned;
    pose();
  };

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const root = rootRef.current;
    const target = root?.querySelector<HTMLElement>(`#vl-${id}`);
    if (!target) return;
    event.preventDefault();
    setIndexOpen(false);
    void playCurtain(() => {
      // El título del capítulo vive en su brochazo: se aterriza con el brochazo
      // ya completo (su final), o en su principio si no está fijado.
      const cut = root?.querySelector<HTMLElement>(`#vl-cut-${id}`);
      if (cut) {
        const rect = cut.getBoundingClientRect();
        const fixed = rect.height > window.innerHeight * 1.2;
        window.scrollTo(0, window.scrollY + (fixed ? rect.bottom - window.innerHeight : rect.top));
      } else {
        target.scrollIntoView({ block: 'start' });
      }
      target.focus({ preventScroll: true });
    });
  };

  const placeLayers = (variant: number) =>
    (['bg', 'subject', 'fg'] as const).map((layer) => (
      <div key={layer} className="vl-place-layer" data-depth={layer}>
        <PlaceArt variant={variant} layer={layer} />
      </div>
    ));

  const sections: Record<string, (tone: Tone) => ReactNode> = {
    countdown: (tone) => (
      <section
        key="countdown"
        id="vl-countdown"
        className={`vl-section vl-count vl-t-${tone}`}
        data-chapter="countdown"
        aria-label={titles.countdown}
        tabIndex={-1}
      >
        <Dial view={view} t={t} />
      </section>
    ),

    venues: (tone) => (
      <section
        key="venues"
        id="vl-venues"
        className={`vl-section vl-venues vl-t-${tone}`}
        data-chapter="venues"
        aria-label={titles.venues}
        tabIndex={-1}
      >
        <ol className="vl-plates">
          {data.venues.map((venue, index) => (
            <Scrub as="li" key={venue.id} className="vl-plate">
              <div className="vl-plate-arch" aria-hidden="true">
                <div className="vl-plate-scene">{placeLayers(index)}</div>
              </div>
              <div className="vl-plate-text">
                <p className="vl-place-kind">{t(`venues.${venue.kind}`)}</p>
                {venue.time ? <p className="vl-place-time">{view.time(venue.time)}</p> : null}
                <h3 className="vl-h3">{venue.name}</h3>
                {venue.address ? <p className="vl-muted">{venue.address}</p> : null}
                {view.text(venue.note) ? (
                  <p className="vl-venue-note">{view.text(venue.note)}</p>
                ) : null}
                {venue.mapUrl ? (
                  <a
                    className="vl-link"
                    href={venue.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('venues.map')}
                    <span className="mk-sr"> · {venue.name}</span>
                  </a>
                ) : null}
              </div>
            </Scrub>
          ))}
        </ol>
      </section>
    ),

    story: (tone) => (
      <section
        key="story"
        id="vl-story"
        className={`vl-story-wrap vl-t-${tone}`}
        data-chapter="story"
        aria-label={titles.story}
        tabIndex={-1}
      >
        <Pinned
          as="div"
          className="vl-story"
          length={storyLength}
          level={storyPinned ? undefined : 'minimo'}
        >
          <ol className="vl-frames" style={{ '--n': story.milestones.length } as CSSProperties}>
            {story.milestones.map((milestone, index) => {
              const fromSlot = storyMedia[index];
              const media: MediaItem | undefined =
                fromSlot ??
                (milestone.photo
                  ? {
                      kind: 'image',
                      src: milestone.photo.src,
                      width: milestone.photo.width,
                      height: milestone.photo.height,
                    }
                  : undefined);
              const alt = milestone.photo ? view.text(milestone.photo.alt) : '';
              return (
                <li key={index} className="vl-frame-row" style={{ '--i': index } as CSSProperties}>
                  {milestone.label ? (
                    <p className="vl-frame-year" aria-hidden="true">
                      {milestone.label}
                    </p>
                  ) : null}
                  <figure className="vl-frame">
                    <div className="vl-frame-mat">
                      <div className="vl-frame-layer" data-depth="bg" aria-hidden="true">
                        <StoryArt index={index} layer="bg" />
                      </div>
                      <div className="vl-frame-layer vl-frame-subject" data-depth="subject">
                        <MediaFrame
                          media={frameMedia(media, alt || view.text(milestone.title))}
                          fallback={<StoryArt index={index} layer="subject" />}
                          aspect="4:5"
                          lite={lite}
                          sample={isSample(media)}
                          sampleLabel={kit('media.sample')}
                        />
                      </div>
                      <div
                        className="vl-frame-layer vl-frame-fg"
                        data-depth="fg"
                        aria-hidden="true"
                      >
                        <StoryArt index={index} layer="fg" />
                      </div>
                    </div>
                    <figcaption className="mk-sr">
                      {t('story.frame', { number: view.number(index + 1) })}
                      {media ? null : ` · ${t('story.art')}`}
                    </figcaption>
                  </figure>
                  <div className="vl-frame-text">
                    <h3 className="vl-h3">
                      {milestone.label ? <span className="mk-sr">{milestone.label}: </span> : null}
                      {view.text(milestone.title)}
                    </h3>
                    {view.text(milestone.text) ? <p>{view.text(milestone.text)}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </Pinned>
      </section>
    ),

    schedule: (tone) => (
      <Scrub
        as="section"
        key="schedule"
        id="vl-schedule"
        className={`vl-section vl-sched vl-t-${tone} vl-o${orderOf('schedule')}`}
        data-chapter="schedule"
        aria-label={titles.schedule}
        tabIndex={-1}
      >
        <ol className="vl-schedule vl-up" style={{ '--n': schedule.items.length } as CSSProperties}>
          {schedule.items.map((item, index) => {
            const venue = view.venueById(item.venueId);
            return (
              <li
                key={index}
                data-highlight={item.highlight ? '' : undefined}
                style={{ '--i': index } as CSSProperties}
              >
                <time>{view.time(item.time)}</time>
                <div>
                  <p className="vl-schedule-title">
                    {view.text(item.title)}
                    {item.highlight ? (
                      <span className="mk-sr"> · {t('schedule.highlight')}</span>
                    ) : null}
                  </p>
                  {view.text(item.detail) ? (
                    item.secret ? (
                      <details className="vl-secret">
                        <summary>{t('schedule.surprise')}</summary>
                        <p>{view.text(item.detail)}</p>
                      </details>
                    ) : (
                      <p className="vl-muted">{view.text(item.detail)}</p>
                    )
                  ) : null}
                  {venue ? <p className="vl-schedule-venue">{venue.name}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>
      </Scrub>
    ),

    dressCode: (tone) => {
      const code = view.text(dressCode.code);
      const words = code.split(/\s+/).filter(Boolean);
      return (
        <section
          key="dressCode"
          id="vl-dressCode"
          className={`vl-section vl-dress vl-t-${tone}`}
          data-chapter="dressCode"
          aria-label={titles.dressCode}
          tabIndex={-1}
        >
          {code ? (
            <BigWord
              className="vl-dress-code"
              text={words.length > 1 ? (words[0] ?? code) : code}
              flourish={words.length > 1 ? words.slice(1).join(' ') : undefined}
              label={code}
              weight={variableType ? [400, 700] : undefined}
              exit
            />
          ) : null}
          {view.text(dressCode.detail) ? (
            <p className="vl-dress-detail" data-vl-rise="">
              {view.text(dressCode.detail)}
            </p>
          ) : null}
          {dressCode.suggestions.length > 0 ? (
            <ul className="vl-dress-lines" data-vl-rise="">
              {dressCode.suggestions.map((suggestion, index) => (
                <li key={index}>{view.text(suggestion)}</li>
              ))}
            </ul>
          ) : null}
          {(
            [
              ['recommended', dressCode.recommendedColors],
              ['avoid', dressCode.avoidColors],
            ] as const
          ).map(([kind, colors]) =>
            colors.length > 0 ? (
              <div key={kind} className="vl-swatches" data-kind={kind} data-vl-rise="">
                <p className="vl-swatches-title">{t(`dressCode.${kind}`)}</p>
                <ul>
                  {colors.map((color, index) => (
                    <li key={index}>
                      <span className="vl-swatch" style={{ backgroundColor: color.hex }} />
                      {view.text(color.name) || color.hex}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null,
          )}
        </section>
      );
    },

    lodging: (tone) => (
      <section
        key="lodging"
        id="vl-lodging"
        className={`vl-section vl-lodging vl-t-${tone} vl-o${orderOf('lodging')}`}
        data-chapter="lodging"
        aria-label={titles.lodging}
        tabIndex={-1}
      >
        <ul className="vl-rows vl-up">
          {lodging.items.map((item, index) => (
            <Scrub as="li" key={index}>
              <h3 className="vl-row-name">{item.name}</h3>
              <div className="vl-row-body">
                {view.text(item.detail) ? (
                  <p className="vl-muted">{view.text(item.detail)}</p>
                ) : null}
                {item.code ? (
                  <p className="vl-code">
                    <span>{t('lodging.code')}</span> {item.code}
                  </p>
                ) : null}
                {item.url ? (
                  <a className="vl-link" href={item.url} target="_blank" rel="noopener noreferrer">
                    {t('lodging.book')}
                    <span className="mk-sr"> · {item.name}</span>
                  </a>
                ) : null}
              </div>
            </Scrub>
          ))}
        </ul>
      </section>
    ),

    gifts: (tone) => (
      <section
        key="gifts"
        id="vl-gifts"
        className={`vl-gifts-wrap vl-t-${tone} vl-o${orderOf('gifts')}`}
        data-chapter="gifts"
        aria-label={titles.gifts}
        tabIndex={-1}
      >
        <Pinned
          as="div"
          className="vl-gifts"
          length={GIFTS_LENGTH}
          level={giftsPinned ? undefined : 'minimo'}
        >
          {giftsIntro ? <Words className="vl-quote" text={giftsIntro} /> : null}
          <ul className="vl-papers">
            {gifts.items.map((gift, index) => (
              <li key={index} style={{ '--i': index } as CSSProperties}>
                <h3 className="vl-row-name">{view.text(gift.title)}</h3>
                {view.text(gift.detail) ? <p>{view.text(gift.detail)}</p> : null}
                {gift.url ? (
                  <a className="vl-link" href={gift.url} target="_blank" rel="noopener noreferrer">
                    {t('gifts.open')}
                    <span className="mk-sr"> · {view.text(gift.title)}</span>
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </Pinned>
      </section>
    ),

    notes: (tone) => (
      <section
        key="notes"
        id="vl-notes"
        className={`vl-section vl-notes-wrap vl-t-${tone} vl-o${orderOf('notes')}`}
        data-chapter="notes"
        aria-label={titles.notes}
        tabIndex={-1}
      >
        <div className="vl-notes vl-up">
          {notes.items.map((note, index) => (
            <details key={index}>
              <summary>{view.text(note.title)}</summary>
              <p>{view.text(note.text)}</p>
            </details>
          ))}
        </div>
      </section>
    ),

    closing: (tone) => (
      <Scrub
        as="section"
        key="closing"
        id="vl-closing"
        className={`vl-section vl-closing vl-t-${tone}`}
        data-chapter="closing"
        aria-label={titles.closing}
        tabIndex={-1}
      >
        <Monogram initials={initials} className="vl-closing-mono" />
        {view.text(closing.message) ? (
          <Lines as="p" className="vl-closing-text" text={view.text(closing.message)} />
        ) : null}
        {view.text(closing.signature) ? (
          <p className="vl-signature">{view.text(closing.signature)}</p>
        ) : null}
      </Scrub>
    ),
  };

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="site"
      context={props}
      defaultPalette={manifest.defaultPalette}
      defaultFontPair={manifest.defaultFontPair}
      defaultIntro={manifest.defaultIntro}
      className={fontClassName}
    >
      <MotionLevelProvider value={motion}>
        <Paper />
        <Veil states={VEIL} />
        <div className="vl-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>
          <div ref={zoneRef} id="vl-hero" className="vl-zone" tabIndex={-1}>
            <div
              className="vl-coverfix"
              style={{ '--fx': focal.x, '--fy': focal.y } as CSSProperties}
            >
              <span className="vl-cover-mat" aria-hidden="true" />
              <div ref={coverRef} className="vl-cover">
                <MediaFrame
                  media={
                    sampleCover
                      ? undefined
                      : frameMedia(cover, t('site.coverAlt', { title: view.title }))
                  }
                  fallback={
                    <div className="vl-cover-art">
                      <CoverArt />
                      {sampleCover ? (
                        <span className="mk-media__sample">{kit('media.sample')}</span>
                      ) : null}
                    </div>
                  }
                  aspect="4:5"
                  priority
                  lite={lite}
                  labels={mediaLabels}
                />
                <span className="vl-cover-veil" aria-hidden="true" />
              </div>
              <p className="vl-cover-tag" aria-hidden="true">
                <span>{view.title}</span>
                {numericDate(view)}
              </p>
            </div>

            <Pinned
              as="header"
              className="vl-hero"
              length={HERO_LENGTH}
              chapter="cover"
              onProgress={onGrow}
            >
              <div className="vl-hero-text">
                <p className="vl-label vl-hero-tag">
                  {view.text(data.invitation.tagline) || t(`types.${data.type}`)}
                </p>
                <div className="vl-names-box">
                  <Names view={view} t={t} />
                </div>
                {view.text(data.place) ? (
                  <p className="vl-hero-place">{view.text(data.place)}</p>
                ) : null}
                {view.text(data.site.intro) ? (
                  <p className="vl-hero-intro">{view.text(data.site.intro)}</p>
                ) : null}
                <p className="vl-scroll" aria-hidden="true">
                  {t('common.scroll')}
                </p>
              </div>
            </Pinned>

            <Pinned
              className="vl-date vl-t-bg"
              length={dateLength}
              chapter="date"
              label={longDate}
              onProgress={onShrink}
            >
              <div className="vl-date-big">
                <BigDate view={view} label={longDate} />
                <p className="vl-date-line" aria-hidden="true">
                  {view.date({ weekday: 'long' })}
                  <span>{view.time(data.time)}</span>
                </p>
              </div>
              {countInDate ? (
                <div id="vl-countdown" className="vl-date-count" tabIndex={-1}>
                  <Dial view={view} t={t} />
                  <p className="vl-date-count-title">{titles.countdown}</p>
                </div>
              ) : null}
            </Pinned>
          </div>

          {plan.map((step) => (
            <Fragment key={step.id}>
              <Cut
                id={`vl-cut-${step.id}`}
                from={step.from}
                to={step.tone}
                hold={step.hold}
                align={step.align}
                look={step.look}
                order={step.order}
                mark={step.id === 'countdown' ? undefined : numberOf(step.id)}
              >
                <ChapterHead title={titles[step.id] ?? ''} intro={intros[step.id]} />
              </Cut>
              {sections[step.id]?.(step.tone)}
            </Fragment>
          ))}

          {links.invitation || links.album ? (
            <>
              <Cut
                from={end.tone}
                to={endTone}
                hold={end.pinned}
                order={plan.length + 1}
                align="center"
              >
                <p className="vl-end-names" aria-hidden="true">
                  {view.title}
                </p>
              </Cut>
              <nav
                className={`vl-more vl-t-${endTone}`}
                data-chapter="more"
                aria-label={t('site.kicker')}
              >
                {links.invitation ? (
                  <a className="vl-button" href={links.invitation}>
                    {t('site.invitationLink')}
                  </a>
                ) : null}
                {links.album ? (
                  <a className="vl-link" href={links.album}>
                    {t('site.albumLink')}
                  </a>
                ) : null}
              </nav>
            </>
          ) : null}
        </main>

        {chapters.length > 1 ? (
          <nav className="vl-index" aria-label={t('common.indexLabel')} data-open={indexOpen}>
            <button
              type="button"
              className="vl-pill vl-index-button"
              aria-expanded={indexOpen}
              aria-controls="vl-index-list"
              onClick={() => setIndexOpen((open) => !open)}
            >
              {indexOpen ? t('common.closeIndex') : t('common.index')}
            </button>
            <ol id="vl-index-list" hidden={!indexOpen}>
              <li>
                <a href="#vl-hero" onClick={(event) => jump(event, 'hero')}>
                  <span aria-hidden="true">{view.number(0, { minimumIntegerDigits: 2 })}</span>
                  {t('common.top')}
                </a>
              </li>
              {chapters.map((id) => (
                <li key={id}>
                  <a href={`#vl-${id}`} onClick={(event) => jump(event, id)}>
                    <span aria-hidden="true">{numberOf(id)}</span>
                    {titles[id]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <BrushCurtain curtainRef={curtainRef} className="vl-curtain">
          <Monogram initials={initials} />
        </BrushCurtain>
      </MotionLevelProvider>
    </PieceRoot>
  );
}
