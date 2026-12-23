'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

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

import {
  CoverArt,
  Monogram,
  PanoramaLand,
  PanoramaLights,
  SampleArt,
  Shoreline,
  TravelIcon,
} from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Sea } from './Sea';
import {
  Countdown,
  dateLine,
  initialsOf,
  LanguageButton,
  lightProps,
  MotionSwitch,
  Names,
  Section,
  SectionHead,
  useKitMotion,
  useMareaMotion,
  useSettled,
  VenueList,
} from './shared';
import { tideMask } from './tide';

import './theme.css';
import './site.css';

/** Nuestras ilustraciones de muestra son SVG en línea: así se reconocen para etiquetarlas. */
const isSample = (media: MediaItem | undefined) =>
  Boolean(media?.src.startsWith('data:image/svg+xml'));

/** Un medio del evento como lo pide `MediaFrame` (los audios no se pintan). */
const frameMedia = (media: MediaItem | undefined, alt: string): FrameMedia | undefined =>
  media && media.kind !== 'audio' ? { ...media, kind: media.kind, alt } : undefined;

/** Secciones que la portada flotante acompaña: lo que se lee justo después de la portada. */
const READING = new Set(['countdown', 'venues']);
/** Dónde para el modo cine y dónde aterrizan las anclas: el inicio de cada sección. */
const STOPS = '.cl-marea [data-section]';

/**
 * Pieza 2: página del evento de Marea.
 *
 * La portada (video o foto del anfitrión) late despacio y al bajar se encoge a
 * una miniatura que acompaña la lectura. Las secciones de color llegan con su
 * canto de agua; la sección Viaje recorre la costa en una panorámica que pasa
 * del día a la noche con el scroll. El "modo cine" recorre la página sola y se
 * detiene al tocar; el índice salta entre secciones con un barrido de ola.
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
  const { story, schedule, dressCode, lodging, gifts, notes, closing, countdown, travel, gallery } =
    data.sections;

  useMareaMotion(rootRef, level, [locale]);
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
  const place = mediaForSlot(manifest, data.appearance, 'travel')[0];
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
    travel: travel.enabled && travel.items.length > 0,
    lodging: lodging.enabled && lodging.items.length > 0,
    schedule: schedule.enabled && schedule.items.length > 0,
    story: story.enabled && story.milestones.length > 0,
    dressCode:
      dressCode.enabled && Boolean(view.text(dressCode.code) || view.text(dressCode.detail)),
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
    travel: view.text(travel.heading) || t('travel.title'),
    lodging: view.text(lodging.heading) || t('lodging.title'),
    schedule: view.text(schedule.heading) || t('schedule.title'),
    story: view.text(story.heading) || t('story.title'),
    dressCode: view.text(dressCode.heading) || t('dressCode.title'),
    gallery: view.text(gallery.heading) || t('gallery.title'),
    gifts: view.text(gifts.heading) || t('gifts.title'),
    notes: view.text(notes.heading) || t('notes.title'),
    closing: t('closing.title'),
  };
  // Secciones numeradas: todo menos la portada y la cuenta regresiva.
  const chapters = shown.filter((id) => id !== 'hero' && id !== 'countdown');
  const numberOf = (id: string) =>
    view.number(chapters.indexOf(id) + 1, { minimumIntegerDigits: 2 });
  const head = (id: string, intro?: string) => (
    <SectionHead number={numberOf(id)} title={titles[id] ?? ''} intro={intro} />
  );

  // La miniatura flotante acompaña la lectura hasta la última sección "de leer"
  // que sigue a la portada (o una pantalla y media, si no hay ninguna).
  const afterHero = shown.slice(shown.indexOf('hero') + 1);
  let pipEnd: string | undefined;
  for (const id of afterHero) {
    if (!READING.has(id)) break;
    pipEnd = id;
  }

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = rootRef.current?.querySelector<HTMLElement>(`#mr-${id}`);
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
      <header key="hero" id="mr-hero" className="mr-hero" data-section="hero" tabIndex={-1}>
        <div className="mr-hero-shore">
          <span className="mr-sun" aria-hidden="true" />
          {lite ? null : <Sea reach={0.2} />}
          <Shoreline />
          <div className="mr-hero-text">
            <p className="mr-label">
              {view.text(data.invitation.tagline) || t(`types.${data.type}`)}
            </p>
            <div className="mr-names-box" data-mr-drift="">
              <Names view={view} t={t} />
            </div>
            <p className="mr-hero-date">{dateLine(view, data)}</p>
            {view.text(data.place) ? (
              <p className="mr-hero-place">{view.text(data.place)}</p>
            ) : null}
            {view.text(data.site.intro) ? (
              <p className="mr-hero-intro">{view.text(data.site.intro)}</p>
            ) : null}
          </div>
          <p className="mr-hero-foot" aria-hidden="true">
            <span className="mr-scroll">{t('common.scroll')}</span>
          </p>
        </div>
        <div className="mr-cover">
          <MediaFrame
            media={frameMedia(cover, t('site.coverAlt', { title: view.title }))}
            fallback={<CoverArt />}
            aspect="4:5"
            priority
            lite={lite}
            variant={settled ? 'pip' : 'inline'}
            pip={
              pipEnd
                ? { until: `#mr-${pipEnd}`, corner: 'bottom-right', margin: 14 }
                : { distance: 1.5, corner: 'bottom-right', margin: 14 }
            }
            labels={mediaLabels}
            sample={isSample(cover)}
            sampleLabel={kit('media.sample')}
          />
        </div>
      </header>
    ),

    countdown: () => (
      <Section key="countdown" id="countdown" className="mr-countdown" label={titles.countdown}>
        <p className="mr-label">{titles.countdown}</p>
        <Countdown view={view} t={t} />
      </Section>
    ),

    venues: () => (
      <Section key="venues" id="venues">
        {head('venues', view.text(data.sections.venues.note))}
        <VenueList data={data} view={view} t={t} />
      </Section>
    ),

    travel: () => (
      <Section key="travel" id="travel" className="mr-travel" tone="soft">
        {head('travel', view.text(travel.intro))}
        <figure className="mr-pano" data-mr-pano="" data-photo={place ? '' : undefined}>
          <div className="mr-pano-sky" aria-hidden="true">
            <span className="mr-pano-sunset" />
            <span className="mr-pano-sundisc" />
            <span className="mr-pano-night" />
          </div>
          <div className="mr-pano-strip">
            {place ? (
              <MediaFrame
                media={frameMedia(place, t('travel.panorama'))}
                fallback={<PanoramaLand />}
                aspect="16:9"
                lite={lite}
              />
            ) : (
              <PanoramaLand />
            )}
            <span className="mr-pano-shade" aria-hidden="true" />
            {place ? null : <PanoramaLights />}
          </div>
          <figcaption>
            <span>{t('common.day')}</span>
            <span className="mr-pano-rule" aria-hidden="true" />
            <span>{t('common.night')}</span>
            <span className="mk-sr">
              {t('travel.panorama')}
              {place ? null : ` · ${t('travel.art')}`}
            </span>
          </figcaption>
        </figure>
        <ul className="mr-cards">
          {travel.items.map((item, index) => {
            const title = view.text(item.title) || t(`travel.${item.kind}`);
            return (
              <li key={index} data-mr-rise="">
                <p className="mr-card-kind">
                  <TravelIcon kind={item.kind} />
                  <span className="mr-label">{t(`travel.${item.kind}`)}</span>
                </p>
                <h3 className="mr-h3">{title}</h3>
                {view.text(item.text) ? <p>{view.text(item.text)}</p> : null}
                {item.list.length > 0 ? (
                  <ul className="mr-checks">
                    {item.list.map((entry, entryIndex) =>
                      view.text(entry) ? <li key={entryIndex}>{view.text(entry)}</li> : null,
                    )}
                  </ul>
                ) : null}
                {item.url ? (
                  <a className="mr-link" href={item.url} target="_blank" rel="noopener noreferrer">
                    {t('travel.open')}
                    <span className="mk-sr"> · {title}</span>
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>
    ),

    lodging: () => (
      <Section key="lodging" id="lodging">
        {head('lodging', view.text(lodging.intro))}
        <ul className="mr-rows">
          {lodging.items.map((item, index) => (
            <li key={index} data-mr-rise="">
              <div>
                <h3 className="mr-h3">{item.name}</h3>
                {view.text(item.detail) ? (
                  <p className="mr-muted">{view.text(item.detail)}</p>
                ) : null}
                {item.code ? (
                  <p className="mr-code">
                    <span className="mr-label">{t('lodging.code')}</span> {item.code}
                  </p>
                ) : null}
              </div>
              {item.url ? (
                <a className="mr-link" href={item.url} target="_blank" rel="noopener noreferrer">
                  {t('lodging.book')}
                  <span className="mk-sr"> · {item.name}</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </Section>
    ),

    schedule: () => (
      <Section key="schedule" id="schedule" tone="soft">
        {head('schedule')}
        <ol className="mr-schedule">
          {schedule.items.map((item, index) => {
            const venue = view.venueById(item.venueId);
            return (
              <li key={index} data-highlight={item.highlight ? '' : undefined} data-mr-rise="">
                <time>{view.time(item.time)}</time>
                <div>
                  <p className="mr-schedule-title">
                    {view.text(item.title)}
                    {item.highlight ? (
                      <span className="mk-sr"> · {t('schedule.highlight')}</span>
                    ) : null}
                  </p>
                  {view.text(item.detail) ? (
                    item.secret ? (
                      <details className="mr-secret">
                        <summary>{t('schedule.surprise')}</summary>
                        <p>{view.text(item.detail)}</p>
                      </details>
                    ) : (
                      <p className="mr-muted">{view.text(item.detail)}</p>
                    )
                  ) : null}
                  {venue ? <p className="mr-label">{venue.name}</p> : null}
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
        <ol className="mr-story">
          {story.milestones.map((milestone, index) => (
            <li key={index} data-mr-rise="">
              {milestone.label ? (
                <p className="mr-story-year" aria-hidden="true">
                  {milestone.label}
                </p>
              ) : null}
              <div>
                <h3 className="mr-h3">
                  {milestone.label ? <span className="mk-sr">{milestone.label}: </span> : null}
                  {view.text(milestone.title)}
                </h3>
                {view.text(milestone.text) ? <p>{view.text(milestone.text)}</p> : null}
                {milestone.photo ? (
                  <MediaFrame
                    className="mr-story-photo"
                    media={{
                      kind: 'image',
                      src: milestone.photo.src,
                      width: milestone.photo.width,
                      height: milestone.photo.height,
                      alt: view.text(milestone.photo.alt) || view.text(milestone.title),
                    }}
                    fallback={<SampleArt index={index} />}
                    aspect="3:2"
                    lite={lite}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </Section>
    ),

    dressCode: () => (
      <Section key="dressCode" id="dressCode" className="mr-dress">
        {head('dressCode')}
        {view.text(dressCode.code) ? (
          <p className="mr-big" data-mr-rise="">
            {view.text(dressCode.code)}
          </p>
        ) : null}
        {view.text(dressCode.detail) ? (
          <p className="mr-lede" data-mr-rise="">
            {view.text(dressCode.detail)}
          </p>
        ) : null}
        {dressCode.suggestions.length > 0 ? (
          <ul className="mr-tags" data-mr-rise="">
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
            <div key={kind} className="mr-swatches" data-kind={kind} data-mr-rise="">
              <p className="mr-label">{t(`dressCode.${kind}`)}</p>
              <ul>
                {colors.map((color, index) => (
                  <li key={index}>
                    <span className="mr-swatch" style={{ backgroundColor: color.hex }} />
                    {view.text(color.name) || color.hex}
                  </li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </Section>
    ),

    gallery: () => (
      <Section key="gallery" id="gallery" className="mr-gallery" tone="soft">
        {head('gallery')}
        <ul className="mr-strip" tabIndex={0} aria-label={t('gallery.strip')}>
          {(photos.length > 0 ? photos : Array.from({ length: 5 }, () => undefined)).map(
            (photo, index) => (
              <li key={index}>
                <figure>
                  <MediaFrame
                    media={photo}
                    fallback={<SampleArt index={index} />}
                    aspect="4:5"
                    lite={lite}
                  />
                  <figcaption>
                    <span aria-hidden="true">
                      {view.number(index + 1, { minimumIntegerDigits: 2 })}
                    </span>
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
        <ul className="mr-rows">
          {gifts.items.map((gift, index) => (
            <li key={index} data-mr-rise="">
              <div>
                <h3 className="mr-h3">{view.text(gift.title)}</h3>
                {view.text(gift.detail) ? (
                  <p className="mr-muted">{view.text(gift.detail)}</p>
                ) : null}
              </div>
              {gift.url ? (
                <a className="mr-link" href={gift.url} target="_blank" rel="noopener noreferrer">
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
        <div className="mr-notes" data-mr-rise="">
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
      <Section key="closing" id="closing" className="mr-closing" tone="ink" label={titles.closing}>
        <span className="mr-moon" aria-hidden="true" />
        <Monogram initials={initials} />
        {view.text(closing.message) ? (
          <p className="mr-closing-text" data-mr-rise="">
            {view.text(closing.message)}
          </p>
        ) : null}
        {view.text(closing.signature) ? (
          <p className="mr-signature" data-mr-rise="">
            {view.text(closing.signature)}
          </p>
        ) : null}
        <Shoreline />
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
      {...lightProps(data)}
    >
      <MotionLevelProvider value={motion}>
        <div className="mr-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>{shown.map((id) => sections[id]?.())}</main>

        {links.invitation || links.album ? (
          <nav className="mr-section mr-more" aria-label={t('site.kicker')}>
            {links.invitation ? (
              <a className="mr-button" href={links.invitation}>
                {t('site.invitationLink')}
              </a>
            ) : null}
            {links.album ? (
              <a className="mr-link" href={links.album}>
                {t('site.albumLink')}
              </a>
            ) : null}
          </nav>
        ) : null}

        {level === 'cine' || chapters.length > 1 ? (
          <div className="mr-dock" role="group" aria-label={t('site.dock')}>
            <CinemaMode
              className="mr-pill"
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
              <nav className="mr-index" aria-label={t('common.indexLabel')} data-open={indexOpen}>
                <button
                  type="button"
                  className="mr-pill"
                  aria-expanded={indexOpen}
                  aria-controls="mr-index-list"
                  onClick={() => setIndexOpen((open) => !open)}
                >
                  {indexOpen ? t('common.closeIndex') : t('common.index')}
                </button>
                <ol id="mr-index-list" hidden={!indexOpen}>
                  <li>
                    <a href="#mr-hero" onClick={(event) => jump(event, 'hero')}>
                      <span aria-hidden="true">{view.number(0, { minimumIntegerDigits: 2 })}</span>
                      {t('common.top')}
                    </a>
                  </li>
                  {chapters.map((id) => (
                    <li key={id}>
                      <a href={`#mr-${id}`} onClick={(event) => jump(event, id)}>
                        <span aria-hidden="true">{numberOf(id)}</span>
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
          <Curtain ref={curtainRef} variant="mask" mask={tideMask} className="mr-curtain">
            <Monogram initials={initials} />
          </Curtain>
        ) : null}
      </MotionLevelProvider>
    </PieceRoot>
  );
}
