'use client';

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from 'react';

import { mediaForSlot, resolveSections } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { MediaItem } from '../_contract/schema';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { CinemaMode, useAnchors } from '../_runtime/motion-kit/Anchors';
import { Curtain, useCurtain } from '../_runtime/motion-kit/Curtain';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import type { MediaItem as FrameMedia } from '../_runtime/motion-kit/mediaFrame.logic';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { Beams, CoverArt, Monogram, SampleArt } from './art';
import { fontClassName } from './fonts';
import { roman } from './geometry';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Nave, type Station } from './Nave';
import {
  Countdown,
  dateLine,
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  Relief,
  Section,
  SectionHead,
  useKitMotion,
  usePiedraMotion,
  useSettled,
  VenueList,
} from './shared';

import './theme.css';
import './site.css';

/** Nuestras ilustraciones de muestra son SVG en línea: así se reconocen para etiquetarlas. */
const isSample = (media: MediaItem | undefined) =>
  Boolean(media?.src.startsWith('data:image/svg+xml'));

/** Un medio del evento como lo pide `MediaFrame` (los audios no se pintan). */
const frameMedia = (media: MediaItem | undefined, alt: string): FrameMedia | undefined =>
  media && media.kind !== 'audio' ? { ...media, kind: media.kind, alt } : undefined;

/**
 * Un marco de 3:4. Con foto o video del anfitrión lo pinta `MediaFrame`; vacío,
 * va directo el arte de la colección (sin montar nada que hidratar).
 */
function Frame({
  media,
  art,
  ...frame
}: {
  media: FrameMedia | undefined;
  art: ReactNode;
} & Pick<
  ComponentProps<typeof MediaFrame>,
  'lite' | 'priority' | 'labels' | 'sample' | 'sampleLabel'
>) {
  return media ? (
    <MediaFrame media={media} fallback={art} aspect="3:4" {...frame} />
  ) : (
    <div className="pd-frame">{art}</div>
  );
}

/** Dónde para el modo cine y dónde aterrizan las anclas: el inicio de cada sección. */
const STOPS = '.cl-piedra [data-section]';

/**
 * Pieza 2: página del evento de Piedra.
 *
 * La portada trae los nombres junto a un arco con la foto o el video del lugar
 * (o los arcos de la colección). Enseguida, la nave: una escena fijada en la que
 * la cámara avanza por tres arcos hasta el altar mientras pasan el día, la hora
 * y el lugar. Las secciones se numeran I · II · III; el índice salta entre ellas
 * con una cortina de piedra en tres bandas y el "modo cine" recorre la página sola.
 */
export default function EventSite(props: PieceProps) {
  const { data, locale, links, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const motion = useKitMotion(motionFromProps(props));
  const { level } = motion;
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const { ref: curtainRef, play: playCurtain } = useCurtain();
  const [indexOpen, setIndexOpen] = useState(false);
  const settled = useSettled();
  const initials = initialsOf(view);
  const { story, schedule, dressCode, lodging, gifts, notes, closing, countdown, gallery } =
    data.sections;

  usePiedraMotion(rootRef, level, [locale]);
  // Anclas suaves: al soltar el scroll cerca del inicio de una sección, aterriza en ella.
  useAnchors({ selector: STOPS, range: 0.14, level });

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
  const mediaLabels = { play: kit('media.play'), pause: kit('media.pause') };
  const photos: FrameMedia[] = [
    ...mediaForSlot(manifest, data.appearance, 'gallery').flatMap((item, index) => {
      const media = frameMedia(item, t('gallery.photo', { number: view.number(index + 1) }));
      return media ? [media] : [];
    }),
    ...gallery.photos.map((photo, index): FrameMedia => ({
      kind: 'image',
      src: photo.src,
      width: photo.width,
      height: photo.height,
      alt: view.text(photo.alt) || t('gallery.photo', { number: view.number(index + 1) }),
    })),
  ];

  // Qué secciones tienen algo que pintar, en el orden que eligió el anfitrión.
  const has: Record<string, boolean> = {
    hero: true,
    countdown: countdown.enabled,
    venues: data.venues.length > 0,
    schedule: schedule.enabled && schedule.items.length > 0,
    story: story.enabled && story.milestones.length > 0,
    dressCode:
      dressCode.enabled && Boolean(view.text(dressCode.code) || view.text(dressCode.detail)),
    lodging: lodging.enabled && lodging.items.length > 0,
    gallery: gallery.enabled || photos.length > 0,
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
    schedule: view.text(schedule.heading) || t('schedule.title'),
    story: view.text(story.heading) || t('story.title'),
    dressCode: view.text(dressCode.heading) || t('dressCode.title'),
    lodging: view.text(lodging.heading) || t('lodging.title'),
    gallery: view.text(gallery.heading) || t('gallery.title'),
    gifts: view.text(gifts.heading) || t('gifts.title'),
    notes: view.text(notes.heading) || t('notes.title'),
    closing: t('closing.title'),
  };
  // Secciones con numeral romano: todo menos la portada y la cuenta regresiva.
  const chapters = shown.filter((id) => id !== 'hero' && id !== 'countdown');
  const numeralOf = (id: string) => roman(chapters.indexOf(id) + 1);
  const head = (id: string, intro?: string) => (
    <SectionHead numeral={numeralOf(id)} title={titles[id] ?? ''} intro={intro} />
  );

  // Las paradas del camino al altar: el día, la hora (con su sede) y el lugar.
  const ceremony = data.venues[0];
  const place = view.text(data.place);
  const stations: Station[] = [
    {
      label: t('nave.date'),
      value: view.date({ day: 'numeric', month: 'long', year: 'numeric' }),
      detail: view.date({ weekday: 'long' }),
    },
    { label: t('nave.time'), value: view.time(data.time), detail: ceremony?.name },
    ...(place ? [{ label: t('nave.place'), value: place }] : []),
  ];

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = rootRef.current?.querySelector<HTMLElement>(`#pd-${id}`);
    if (!target) return;
    event.preventDefault();
    setIndexOpen(false);
    void playCurtain(() => {
      target.scrollIntoView({ block: 'start' });
      target.focus({ preventScroll: true });
    });
  };

  const sections: Record<string, () => ReactNode> = {
    hero: () => (
      <header key="hero" id="pd-hero" className="pd-hero" data-section="hero" tabIndex={-1}>
        <div className="pd-hero-text">
          <p className="pd-label">
            {view.text(data.invitation.tagline) || t(`types.${data.type}`)}
          </p>
          <div className="pd-names-box">
            <Names view={view} t={t} />
          </div>
          <p className="pd-hero-date">{dateLine(view, data)}</p>
          {place ? <p className="pd-hero-place">{place}</p> : null}
          {view.text(data.site.intro) ? (
            <p className="pd-hero-intro">{view.text(data.site.intro)}</p>
          ) : null}
        </div>
        <figure className="pd-cover" data-pd-drift="">
          <Frame
            media={frameMedia(cover, t('site.coverAlt', { title: view.title }))}
            art={<CoverArt />}
            priority
            lite={lite}
            labels={mediaLabels}
            sample={isSample(cover)}
            sampleLabel={kit('media.sample')}
          />
          <Beams />
          {cover ? null : <figcaption className="mk-sr">{t('site.coverArt')}</figcaption>}
        </figure>
      </header>
    ),

    countdown: () => (
      <Section key="countdown" id="countdown" className="pd-countdown" label={titles.countdown}>
        <p className="pd-label">{titles.countdown}</p>
        <Countdown view={view} t={t} />
      </Section>
    ),

    venues: () => (
      <Section key="venues" id="venues">
        {head('venues', view.text(data.sections.venues.note))}
        <VenueList data={data} view={view} t={t} />
      </Section>
    ),

    schedule: () => (
      <Section key="schedule" id="schedule" tone="soft">
        {head('schedule')}
        <ol className="pd-schedule">
          {schedule.items.map((item, index) => {
            const venue = view.venueById(item.venueId);
            return (
              <li key={index} data-highlight={item.highlight ? '' : undefined} data-pd-rise="">
                <time>{view.time(item.time)}</time>
                <div>
                  <p className="pd-schedule-title">
                    {view.text(item.title)}
                    {item.highlight ? (
                      <span className="mk-sr"> · {t('schedule.highlight')}</span>
                    ) : null}
                  </p>
                  {view.text(item.detail) ? (
                    item.secret ? (
                      <details className="pd-secret">
                        <summary>{t('schedule.surprise')}</summary>
                        <p>{view.text(item.detail)}</p>
                      </details>
                    ) : (
                      <p className="pd-muted">{view.text(item.detail)}</p>
                    )
                  ) : null}
                  {venue ? <p className="pd-label">{venue.name}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>
      </Section>
    ),

    story: () => (
      <Section key="story" id="story">
        {head('story', view.text(story.intro))}
        <ol className="pd-story">
          {story.milestones.map((milestone, index) => (
            <li key={index}>
              {/* Cuadro en tres capas: el fondo, el sujeto y la luz se mueven a distinto paso. */}
              <div className="pd-niche" data-pd-niche="" data-pd-rise="">
                <div className="pd-niche-subject">
                  <Frame
                    media={
                      milestone.photo
                        ? {
                            kind: 'image',
                            src: milestone.photo.src,
                            width: milestone.photo.width,
                            height: milestone.photo.height,
                            alt: view.text(milestone.photo.alt) || view.text(milestone.title),
                          }
                        : undefined
                    }
                    art={<SampleArt index={index + 1} />}
                    lite={lite}
                  />
                </div>
                <Beams className="pd-niche-front" />
              </div>
              <div className="pd-story-text" data-pd-rise="">
                {milestone.label ? (
                  <p className="pd-story-year" aria-hidden="true">
                    {milestone.label}
                  </p>
                ) : null}
                <h3 className="pd-h3">
                  {milestone.label ? <span className="mk-sr">{milestone.label}: </span> : null}
                  {view.text(milestone.title)}
                </h3>
                {view.text(milestone.text) ? <p>{view.text(milestone.text)}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </Section>
    ),

    dressCode: () => (
      <Section key="dressCode" id="dressCode" className="pd-dress" tone="soft">
        {head('dressCode')}
        {view.text(dressCode.code) ? (
          <p className="pd-big" data-pd-rise="">
            {view.text(dressCode.code)}
          </p>
        ) : null}
        {view.text(dressCode.detail) ? (
          <p className="pd-lede" data-pd-rise="">
            {view.text(dressCode.detail)}
          </p>
        ) : null}
        {dressCode.suggestions.length > 0 ? (
          <ul className="pd-tags" data-pd-rise="">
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
            <div key={kind} className="pd-swatches" data-kind={kind} data-pd-rise="">
              <p className="pd-label">{t(`dressCode.${kind}`)}</p>
              <ul>
                {colors.map((color, index) => (
                  <li key={index}>
                    <span className="pd-swatch" style={{ backgroundColor: color.hex }} />
                    {view.text(color.name) || color.hex}
                  </li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </Section>
    ),

    lodging: () => (
      <Section key="lodging" id="lodging">
        {head('lodging', view.text(lodging.intro))}
        <ul className="pd-rows">
          {lodging.items.map((item, index) => (
            <li key={index} data-pd-rise="">
              <div>
                <h3 className="pd-h3">{item.name}</h3>
                {view.text(item.detail) ? (
                  <p className="pd-muted">{view.text(item.detail)}</p>
                ) : null}
                {item.code ? (
                  <p className="pd-code">
                    <span className="pd-label">{t('lodging.code')}</span> {item.code}
                  </p>
                ) : null}
              </div>
              {item.url ? (
                <a className="pd-link" href={item.url} target="_blank" rel="noopener noreferrer">
                  {t('lodging.book')}
                  <span className="mk-sr"> · {item.name}</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </Section>
    ),

    gallery: () => (
      <Section key="gallery" id="gallery" className="pd-gallery" tone="soft">
        {head('gallery')}
        <ul className="pd-strip" tabIndex={0} aria-label={t('gallery.strip')}>
          {(photos.length > 0 ? photos : Array.from({ length: 5 }, () => undefined)).map(
            (photo, index) => (
              <li key={index}>
                <figure>
                  <Frame media={photo} art={<SampleArt index={index} />} lite={lite} />
                  <figcaption>
                    <span aria-hidden="true">{roman(index + 1)}</span>
                    {photo ? null : (
                      <span className="mk-sr">
                        {t('gallery.art', { number: view.number(index + 1) })}
                      </span>
                    )}
                  </figcaption>
                </figure>
              </li>
            ),
          )}
        </ul>
      </Section>
    ),

    gifts: () => (
      <Section key="gifts" id="gifts">
        {head('gifts', view.text(gifts.intro))}
        <ul className="pd-rows">
          {gifts.items.map((gift, index) => (
            <li key={index} data-pd-rise="">
              <div>
                <h3 className="pd-h3">{view.text(gift.title)}</h3>
                {view.text(gift.detail) ? (
                  <p className="pd-muted">{view.text(gift.detail)}</p>
                ) : null}
              </div>
              {gift.url ? (
                <a className="pd-link" href={gift.url} target="_blank" rel="noopener noreferrer">
                  {t('gifts.open')}
                  <span className="mk-sr"> · {view.text(gift.title)}</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </Section>
    ),

    notes: () => (
      <Section key="notes" id="notes">
        {head('notes')}
        <div className="pd-notes" data-pd-rise="">
          {notes.items.map((note, index) => (
            <details key={index}>
              <summary>{view.text(note.title)}</summary>
              <p>{view.text(note.text)}</p>
            </details>
          ))}
        </div>
      </Section>
    ),

    closing: () => (
      <Section key="closing" id="closing" className="pd-closing" tone="ink" label={titles.closing}>
        <Beams />
        <Relief initials={initials} label={t('common.moveLight')} />
        {view.text(closing.message) ? (
          <p className="pd-closing-text" data-pd-rise="">
            {view.text(closing.message)}
          </p>
        ) : null}
        {view.text(closing.signature) ? (
          <p className="pd-signature" data-pd-rise="">
            {view.text(closing.signature)}
          </p>
        ) : null}
      </Section>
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
        <div className="pd-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>
          {shown.map((id) =>
            id === 'hero'
              ? [
                  sections.hero?.(),
                  <Nave
                    key="nave"
                    stations={stations}
                    title={view.title}
                    labels={{
                      label: t('nave.label'),
                      kicker: t('nave.kicker'),
                      altar: t('nave.altar'),
                    }}
                  />,
                ]
              : sections[id]?.(),
          )}
        </main>

        {links.invitation || links.album ? (
          <nav className="pd-section pd-more" aria-label={t('site.kicker')}>
            {links.invitation ? (
              <a className="pd-button" href={links.invitation}>
                {t('site.invitationLink')}
              </a>
            ) : null}
            {links.album ? (
              <a className="pd-link" href={links.album}>
                {t('site.albumLink')}
              </a>
            ) : null}
          </nav>
        ) : null}

        {level === 'cine' || chapters.length > 1 ? (
          <div className="pd-dock" role="group" aria-label={t('site.dock')}>
            <CinemaMode
              className="pd-pill"
              selector={STOPS}
              speed={150}
              holdMs={1900}
              labels={{
                cinema: kit('anchors.cinema'),
                pause: kit('anchors.pause'),
                label: kit('anchors.label'),
              }}
            />
            {chapters.length > 1 ? (
              <nav className="pd-index" aria-label={t('common.indexLabel')} data-open={indexOpen}>
                <button
                  type="button"
                  className="pd-pill"
                  aria-expanded={indexOpen}
                  aria-controls="pd-index-list"
                  onClick={() => setIndexOpen((open) => !open)}
                >
                  {indexOpen ? t('common.closeIndex') : t('common.index')}
                </button>
                <ol id="pd-index-list" hidden={!indexOpen}>
                  <li>
                    <a href="#pd-hero" onClick={(event) => jump(event, 'hero')}>
                      <span aria-hidden="true">·</span>
                      {t('common.top')}
                    </a>
                  </li>
                  {chapters.map((id) => (
                    <li key={id}>
                      <a href={`#pd-${id}`} onClick={(event) => jump(event, id)}>
                        <span aria-hidden="true">{numeralOf(id)}</span>
                        {titles[id]}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
          </div>
        ) : null}

        {settled ? (
          <Curtain ref={curtainRef} variant="bands" bands={3} className="pd-curtain">
            <Monogram initials={initials} />
          </Curtain>
        ) : null}
      </MotionLevelProvider>
    </PieceRoot>
  );
}
