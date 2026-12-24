'use client';

import {
  memo,
  useDeferredValue,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

import { mediaForSlot, resolveSections } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { MediaItem, Photo } from '../_contract/schema';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { BigWord } from '../_runtime/motion-kit/BigWord';
import { clamp } from '../_runtime/motion-kit/easings';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import type { MediaItem as FrameMedia } from '../_runtime/motion-kit/mediaFrame.logic';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import {
  MotionLevelProvider,
  motionFromProps,
  useMotionLevel,
} from '../_runtime/motion-kit/MotionLevel';
import { Pinned } from '../_runtime/motion-kit/Pinned';

import { Moon } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { leafMask, useJardinMotion } from './motion';
import { Plate } from './plates';
import {
  ARMED,
  bigDate,
  Chapter,
  Controls,
  CountScene,
  Fireflies,
  Guide,
  HeroScene,
  LeafCurtain,
  PathScene,
  Ribbon,
  sequence,
  StringLights,
  useLeafCurtain,
  Written,
  type ChapterSpec,
  type Tone,
} from './shared';

import './theme.css';

/**
 * Pieza 2 · página del evento de Jardín Nocturno.
 *
 * El mismo jardín, recorrido entero y por escenas (ver `GUION.md`). Cada
 * sección que el anfitrión apagó o dejó sin contenido desaparece sin dejar
 * hueco, y entre las que quedan siempre va la hoja. Solo cuatro actos llegan
 * con cartel (historia, camino, la noche y el claro); los demás entran cada uno
 * a su manera: la frase, la cifra, la palabra gigante, la cinta o su título.
 */
export default function EventSite(incoming: PieceProps) {
  /*
   * Lo que manda la plataforma después de hidratar (el nivel `suave` en un equipo
   * modesto, el modo ligero) llega aquí como props nuevas. Con `useDeferredValue`
   * ese cambio se pinta por tandas y sin bloquear: mientras tanto, el cuerpo
   * (`memo`) se queda como estaba y la página responde.
   */
  const props = useDeferredValue(incoming);
  const motion = motionFromProps(props);
  const rootRef = useRef<HTMLDivElement>(null);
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
        <Fireflies lite={props.lite}>
          <SiteBody {...props} rootRef={rootRef} />
        </Fireflies>
      </MotionLevelProvider>
    </PieceRoot>
  );
}

/** La luciérnaga guía, capítulo por capítulo (ver `GUION.md`). */
const GUIDE = {
  hero: { x: 70, y: 30, scale: 1, color: 'var(--jn-glow)' },
  people: { x: 12, y: 60, scale: 0.6 },
  countdown: { x: 50, y: 16, scale: 1.6, color: 'var(--jn-glow)' },
  story: { x: 86, y: 18, scale: 0.8, color: 'var(--jn-gold)' },
  venues: { x: 84, y: 34, scale: 0.9, color: 'var(--jn-gold)' },
  schedule: { x: 10, y: 24, scale: 0.7, color: 'var(--jn-glow)' },
  dressCode: { x: 88, y: 16, scale: 1.1 },
  gallery: { x: 16, y: 14, scale: 0.7, color: 'var(--jn-gold)' },
  gifts: { x: 88, y: 30, scale: 0.6, color: 'var(--jn-glow)' },
  lodging: { x: 12, y: 74, scale: 0.6 },
  notes: { x: 14, y: 18, scale: 0.6 },
  closing: { x: 90, y: 12, scale: 1.3, color: 'var(--jn-glow)' },
  more: { x: 90, y: 12, scale: 1.3, color: 'var(--jn-glow)' },
} as const;

/** Con textos más largos que esto, la historia no cabe fijada: va en flujo normal. */
const STORY_PIN_LIMIT = 230;
/** Con más momentos que estos, el programa no cabe en una pantalla fijada. */
const SCHEDULE_PIN_LIMIT = 6;

const photoToMedia = (photo: Photo, alt: string): FrameMedia => ({
  kind: 'image',
  src: photo.src,
  width: photo.width,
  height: photo.height,
  alt,
});

/** Un medio del espacio (ya filtrado por `mediaForSlot`) como lo pide `MediaFrame`. */
const slotToMedia = (item: MediaItem, alt: string): FrameMedia[] =>
  item.kind === 'audio' ? [] : [{ ...item, kind: item.kind, alt }];

interface Memory {
  label: string;
  title: string;
  text: string;
  frame: ReactNode;
}

/**
 * La historia, fijada: cada recuerdo es una lámina grande que se descubre con
 * la máscara de hoja atada al scroll, sobre la anterior; el año gigante y el
 * texto se relevan al terminar de abrirse. En flujo normal es una lista.
 */
function StoryScene({
  tone,
  title,
  intro,
  memories,
}: {
  tone: Tone;
  title: string;
  intro: string;
  memories: readonly Memory[];
}) {
  const count = memories.length;
  const [active, setActive] = useState(0);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const fits = memories.every((memory) => memory.text.length <= STORY_PIN_LIMIT);

  const paint = (progress: number, { pinned }: { pinned: boolean }) => {
    frames.current.forEach((frame, index) => {
      if (!frame) return;
      // La primera lámina ya está; cada una de las siguientes se abre al final del tramo anterior.
      const open = !pinned || index === 0 ? 1 : clamp((progress * count - index + 0.5) / 0.5);
      frame.style.clipPath = open >= 1 ? '' : leafMask(open, 0.02);
      frame.style.visibility = open <= 0 ? 'hidden' : '';
    });
  };

  return (
    <Chapter
      id="story"
      tone={tone}
      className="jn-story"
      labelledBy="jn-story-title"
      edges={[{ art: 'line', corner: 'bl', layer: 3 }]}
    >
      <Pinned
        as="div"
        className="jn-story__pin"
        length={Math.min(5, Math.max(1.4, count * 0.8))}
        marks={
          count > 1 ? Array.from({ length: count - 1 }, (_, index) => (index + 1) / count) : ARMED
        }
        level={fits ? undefined : 'minimo'}
        onProgress={paint}
        onStep={(step, { pinned }) => setActive(pinned ? Math.min(step, count - 1) : -1)}
      >
        <header className="jn-story__head">
          {/* El cartel de la hoja acaba de decirlo: aquí queda para lectores de pantalla. */}
          <h2 id="jn-story-title" className="mk-sr">
            {title}
          </h2>
          {intro ? <p className="jn-story__intro">{intro}</p> : null}
        </header>
        <ol className="jn-story__list">
          {memories.map((memory, index) => (
            <li
              key={index}
              className="jn-memory"
              data-active={active < 0 || index === active ? '' : undefined}
            >
              <p className="jn-memory__year" aria-hidden="true">
                {memory.label}
              </p>
              <div
                ref={(element) => {
                  frames.current[index] = element;
                }}
                className="jn-memory__frame"
              >
                {memory.frame}
              </div>
              <div className="jn-memory__text">
                <p className="mk-sr">{memory.label}</p>
                <h3 className="jn-memory__title">{memory.title}</h3>
                {memory.text ? <p className="jn-text">{memory.text}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </Pinned>
    </Chapter>
  );
}

const SiteBody = memo(function SiteBody(
  props: PieceProps & { rootRef: RefObject<HTMLDivElement | null> },
) {
  const { data, locale, links, branding, lite, mode, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useLeafCurtain();
  const { story, schedule, dressCode, gifts, lodging, notes, gallery, closing, countdown } =
    data.sections;

  useJardinMotion(rootRef, level, [locale, data]);

  const mediaLabels = { play: kit('media.play'), pause: kit('media.pause') };
  const photoLabel = (index: number) => t('gallery.photo', { number: view.number(index + 1) });
  const storyMedia = mediaForSlot(manifest, data.appearance, 'story');
  const galleryMedia: FrameMedia[] = [
    ...mediaForSlot(manifest, data.appearance, 'gallery').flatMap((item, index) =>
      slotToMedia(item, photoLabel(index)),
    ),
    ...gallery.photos.map((photo, index) =>
      photoToMedia(photo, view.text(photo.alt) || photoLabel(index)),
    ),
  ].slice(0, 8);

  const frame = (media: FrameMedia | undefined, plate: number): ReactNode => (
    <div className="jn-frame">
      <MediaFrame
        media={media}
        fallback={<Plate index={plate} />}
        aspect="4:5"
        lite={lite}
        labels={mediaLabels}
        sample={mode === 'demo'}
        sampleLabel={kit('media.sample')}
      />
    </div>
  );

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const intro = view.text(data.site.intro);
  const people = [
    { key: 'parents', list: data.parents },
    { key: 'godparents', list: data.godparents },
  ].filter((group) => group.list.length > 0);

  const hasLinks = !!(links.invitation || links.album);
  const tail: ReactNode = (
    <>
      {hasLinks ? (
        <nav className="jn-more" aria-label={t('site.label')}>
          <div className="jn-more__links" data-rise="">
            {links.invitation ? (
              <a className="jn-button" href={links.invitation} onClick={followLink}>
                {t('site.invitationLink')}
              </a>
            ) : null}
            {links.album ? (
              <a className="jn-button jn-button--ghost" href={links.album} onClick={followLink}>
                {t('site.albumLink')}
              </a>
            ) : null}
          </div>
        </nav>
      ) : null}
      {branding ? (
        <footer className="jn-footer">
          <a className="jn-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        </footer>
      ) : null}
    </>
  );

  const sections: Record<string, (last: boolean) => ChapterSpec | null> = {
    hero: () =>
      intro || people.length > 0
        ? {
            id: 'people',
            render: (tone) => (
              <Chapter
                id="people"
                tone={tone}
                className="jn-welcome"
                label={t('site.label')}
                edges={[{ art: 'olive', corner: 'tr', layer: 4 }]}
                hold
              >
                {intro ? (
                  <p className="jn-quote" data-rise="">
                    {intro}
                  </p>
                ) : null}
                {people.length > 0 ? (
                  <div className="jn-people" data-rise="">
                    {people.map((group) => (
                      <div key={group.key} className="jn-people__group">
                        <p className="jn-label">{t(`people.${group.key}`)}</p>
                        <ul>
                          {group.list.map((person, index) => (
                            <li key={index}>
                              <span>{person.name}</span>
                              {view.text(person.role) ? (
                                <small>{view.text(person.role)}</small>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : null}
              </Chapter>
            ),
          }
        : null,

    countdown: () =>
      countdown.enabled
        ? {
            id: 'countdown',
            render: (tone) => <CountScene view={view} t={t} tone={tone} />,
          }
        : null,

    story: () =>
      story.enabled && story.milestones.length > 0
        ? {
            id: 'story',
            card: view.text(story.heading) || t('story.title'),
            render: (tone) => (
              <StoryScene
                tone={tone}
                title={view.text(story.heading) || t('story.title')}
                intro={view.text(story.intro)}
                memories={story.milestones.map((milestone, index) => {
                  const title = view.text(milestone.title);
                  const fromSlot = storyMedia[index];
                  const media = fromSlot
                    ? slotToMedia(fromSlot, title)[0]
                    : milestone.photo
                      ? photoToMedia(milestone.photo, view.text(milestone.photo.alt) || title)
                      : undefined;
                  return {
                    label:
                      milestone.label || t('story.chapter', { number: view.number(index + 1) }),
                    title,
                    text: view.text(milestone.text),
                    frame: frame(media, index),
                  };
                })}
              />
            ),
          }
        : null,

    venues: () =>
      data.venues.length > 0
        ? {
            id: 'venues',
            card: view.text(data.sections.venues.heading) || t('venues.title'),
            render: (tone) => <PathScene data={data} view={view} t={t} tone={tone} />,
          }
        : null,

    schedule: () =>
      schedule.enabled && schedule.items.length > 0
        ? {
            id: 'schedule',
            card: view.text(schedule.heading) || t('schedule.title'),
            render: (tone) => (
              <Chapter
                id="schedule"
                tone={tone}
                className="jn-night"
                labelledBy="jn-schedule-title"
                edges={[{ art: 'fern', corner: 'br', layer: 2 }]}
              >
                <Pinned
                  as="div"
                  className="jn-night__pin"
                  marks={ARMED}
                  length={clamp(schedule.items.length * 0.34, 1.2, 2.2)}
                  level={schedule.items.length > SCHEDULE_PIN_LIMIT ? 'minimo' : undefined}
                >
                  <div className="jn-night__sky" aria-hidden="true">
                    <div className="jn-night__orbit">
                      <Moon />
                    </div>
                  </div>
                  <h2 id="jn-schedule-title" className="mk-sr">
                    {view.text(schedule.heading) || t('schedule.title')}
                  </h2>
                  <ol
                    className="jn-night__list"
                    style={{ '--n': schedule.items.length } as CSSProperties}
                  >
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
                            <h3>{view.text(item.title)}</h3>
                            {view.text(item.detail) ? <p>{view.text(item.detail)}</p> : null}
                            {venue ? <p className="jn-night__venue">{venue.name}</p> : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </Pinned>
              </Chapter>
            ),
          }
        : null,

    dressCode: () => {
      const code = view.text(dressCode.code);
      const detail = view.text(dressCode.detail);
      const suggestions = dressCode.suggestions.map((item) => view.text(item)).filter(Boolean);
      const swatches = [
        { key: 'recommended', colors: dressCode.recommendedColors },
        { key: 'avoid', colors: dressCode.avoidColors },
      ].filter((group) => group.colors.length > 0);
      if (!dressCode.enabled || !(code || detail || suggestions.length || swatches.length)) {
        return null;
      }
      // La última palabra del código va de remate en cursiva ("Formal / de noche").
      const cut = code.indexOf(' ');
      return {
        id: 'dressCode',
        render: (tone) => (
          <Chapter id="dressCode" tone={tone} className="jn-dress" labelledBy="jn-dress-title" hold>
            <h2 id="jn-dress-title" className="jn-label">
              {view.text(dressCode.heading) || t('dressCode.title')}
            </h2>
            {code ? (
              <BigWord
                text={cut > 0 ? code.slice(0, cut) : code}
                flourish={cut > 0 ? code.slice(cut + 1) : undefined}
                label={code}
                weight={[300, 600]}
                className="jn-bigword"
              />
            ) : null}
            {detail ? (
              <p className="jn-text jn-dress__detail" data-rise="">
                {detail}
              </p>
            ) : null}
            {suggestions.length > 0 ? (
              <ul className="jn-dress__tips" data-rise="">
                {suggestions.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : null}
            {swatches.map((group) => (
              <div key={group.key} className="jn-swatches" data-kind={group.key} data-rise="">
                <p className="jn-label">{t(`dressCode.${group.key}`)}</p>
                <ul>
                  {group.colors.map((color, index) => (
                    <li key={index}>
                      <span
                        className="jn-swatches__dot"
                        style={{ '--jn-swatch': color.hex } as CSSProperties}
                        aria-hidden="true"
                      />
                      <span>{view.text(color.name) || color.hex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Chapter>
        ),
      };
    },

    gallery: () =>
      gallery.enabled
        ? {
            id: 'gallery',
            render: (tone) => {
              const title = view.text(gallery.heading) || t('gallery.title');
              const items =
                galleryMedia.length > 0
                  ? galleryMedia
                  : Array.from<FrameMedia | undefined>({ length: 6 });
              return (
                <Chapter
                  id="gallery"
                  tone={tone}
                  className="jn-gallery"
                  labelledBy="jn-gallery-title"
                >
                  <Ribbon
                    label={title}
                    items={items.map((media, index) => frame(media, index + 2))}
                  >
                    <h2 id="jn-gallery-title" className="jn-label jn-ribbon__title">
                      {title}
                    </h2>
                  </Ribbon>
                </Chapter>
              );
            },
          }
        : null,

    gifts: () =>
      gifts.enabled && gifts.items.length > 0
        ? {
            id: 'gifts',
            play: true,
            render: (tone) => (
              <Chapter id="gifts" tone={tone} className="jn-gifts" labelledBy="jn-gifts-title" hold>
                <h2 id="jn-gifts-title" className="jn-title">
                  {view.text(gifts.heading) || t('gifts.title')}
                </h2>
                {view.text(gifts.intro) ? (
                  <p className="jn-quote" data-rise="">
                    {view.text(gifts.intro)}
                  </p>
                ) : null}
                <ul className="jn-rows">
                  {gifts.items.map((gift, index) => (
                    <li key={index} data-rise="">
                      <h3>{view.text(gift.title)}</h3>
                      {view.text(gift.detail) ? <p>{view.text(gift.detail)}</p> : null}
                      {gift.url ? (
                        <a
                          className="jn-link"
                          href={gift.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t('gifts.openOf', { name: view.text(gift.title) })}
                        >
                          {t('gifts.open')}
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </Chapter>
            ),
          }
        : null,

    lodging: () =>
      lodging.enabled && lodging.items.length > 0
        ? {
            id: 'lodging',
            play: true,
            render: (tone) => (
              <Chapter
                id="lodging"
                tone={tone}
                className="jn-lodging"
                labelledBy="jn-lodging-title"
                edges={[{ art: 'far', corner: 'br', layer: 1 }]}
                hold
              >
                <h2 id="jn-lodging-title" className="jn-title">
                  {view.text(lodging.heading) || t('lodging.title')}
                </h2>
                {view.text(lodging.intro) ? (
                  <p className="jn-text" data-rise="">
                    {view.text(lodging.intro)}
                  </p>
                ) : null}
                <ol className="jn-stays">
                  {lodging.items.map((place, index) => (
                    <li key={index} data-rise="">
                      <h3>{place.name}</h3>
                      {view.text(place.detail) ? <p>{view.text(place.detail)}</p> : null}
                      {place.code ? (
                        <p className="jn-stays__code">{t('lodging.code', { code: place.code })}</p>
                      ) : null}
                      {place.url ? (
                        <a
                          className="jn-link"
                          href={place.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t('lodging.bookOf', { name: place.name })}
                        >
                          {t('lodging.book')}
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </Chapter>
            ),
          }
        : null,

    notes: () =>
      notes.enabled && notes.items.length > 0
        ? {
            id: 'notes',
            play: true,
            render: (tone) => (
              <Chapter id="notes" tone={tone} className="jn-memo" labelledBy="jn-notes-title" hold>
                <h2 id="jn-notes-title" className="jn-title">
                  {view.text(notes.heading) || t('notes.title')}
                </h2>
                <div className="jn-notes">
                  {notes.items.map((note, index) => (
                    <details key={index} className="jn-note" data-rise="">
                      <summary>{view.text(note.title)}</summary>
                      <p>{view.text(note.text)}</p>
                    </details>
                  ))}
                </div>
              </Chapter>
            ),
          }
        : null,

    closing: (last) => {
      const message = view.text(closing.message);
      const signature = view.text(closing.signature);
      if (!closing.enabled || !(message || signature)) return null;
      return {
        id: 'closing',
        tone: 'ember',
        card: t('closing.card'),
        render: (tone) => (
          <Chapter id="closing" tone={tone} className="jn-rsvp" label={t('closing.title')}>
            <div className="jn-clearing" aria-hidden="true" />
            <Pinned as="div" length={1.2} marks={ARMED} className="jn-ask jn-farewell">
              <StringLights bulbs={13} />
              <BigWord
                as="h2"
                text={t('closing.word')}
                flourish={t('closing.tail')}
                label={t('closing.title')}
                weight={[300, 600]}
                className="jn-bigword"
              />
              {message ? <p className="jn-farewell__message">{message}</p> : null}
              {signature ? (
                <p className="jn-farewell__signature">
                  <Written>{signature}</Written>
                </p>
              ) : null}
            </Pinned>
            {last ? tail : null}
          </Chapter>
        ),
      };
    },
  };

  // Primero se sabe qué capítulos quedan; el cierre solo lleva los enlaces si es el último.
  const ids = resolveSections(manifest, data.appearance)
    .filter((section) => section.visible && sections[section.id]?.(false))
    .map((section) => section.id);
  const closes = ids[ids.length - 1] === 'closing';
  const chapters = ids.map((id) => sections[id]?.(closes && id === 'closing') ?? null);
  if (!closes && (hasLinks || branding)) {
    chapters.push({
      id: 'more',
      tone: 'ember',
      card: t('closing.card'),
      render: (tone) => (
        <Chapter id="more" tone={tone} className="jn-rsvp" label={t('site.label')}>
          <div className="jn-clearing" aria-hidden="true" />
          <StringLights bulbs={13} />
          {tail}
        </Chapter>
      ),
    });
  }

  return (
    <>
      <LeafCurtain ref={curtainRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playCurtain}
        label={t('common.controls')}
      />

      <main className="jn-main">
        <Guide states={GUIDE} />
        <HeroScene
          view={view}
          data={data}
          t={t}
          lite={lite}
          tagline={tagline}
          big={bigDate(view, data, t)}
          hint={t('hero.scroll')}
        />
        {sequence(chapters)}
      </main>
    </>
  );
});
