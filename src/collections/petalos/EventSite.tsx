'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

import { mediaForSlot, resolveSections } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { MediaItem } from '../_contract/schema';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { Curtain, useCurtain } from '../_runtime/motion-kit/Curtain';
import { ImageTrail } from '../_runtime/motion-kit/ImageTrail';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import type { MediaItem as FrameMedia } from '../_runtime/motion-kit/mediaFrame.logic';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { Bloom, Monogram, Vignette } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { gustMask, trailCards } from './petals';
import {
  Countdown,
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  PetalAir,
  SectionHead,
  useKitMotion,
  usePetalosMotion,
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
 * Pieza 2: página del evento de Pétalos.
 *
 * La portada se queda fija mientras el scroll abre la flor, anillo por anillo
 * (si el anfitrión subió una foto, aparece en su corazón). Cada sección empieza
 * con un ramito que se abre; la historia crece a lo largo de un tallo y, al
 * pasar el dedo por ella, deja una estela de fotos. El menú salta entre
 * secciones con una ráfaga de pétalos.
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
  const [cards, setCards] = useState<string[]>([]);
  const initials = initialsOf(view);
  const { story, schedule, dressCode, lodging, gifts, notes, closing, countdown } = data.sections;

  usePetalosMotion(rootRef, level, [locale]);

  // El menú se cierra con Escape.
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
  const paletteKey = `${data.appearance.palette ?? ''}|${data.appearance.customAccent ?? ''}`;

  // La estela de la historia: las fotos del anfitrión o, si no hay, tarjetas
  // florales con los colores de la paleta (se dibujan al despertar la pieza).
  const photos = [
    ...storyMedia.filter((media) => media.kind === 'image').map((media) => media.src),
    ...story.milestones.flatMap((milestone) => (milestone.photo ? [milestone.photo.src] : [])),
  ].slice(0, 8);
  const needCards = level === 'cine' && photos.length === 0;
  useEffect(() => {
    const root = rootRef.current;
    if (!needCards || !root) return;
    const style = window.getComputedStyle(root);
    const read = (name: string) => style.getPropertyValue(name).trim();
    const next = trailCards({
      base: read('--pt-paper'),
      petal: read('--pt-petal-1'),
      petal2: read('--pt-petal-0'),
      heart: read('--pt-petal-3'),
    });
    const timer = window.setTimeout(() => setCards(next), 0);
    return () => window.clearTimeout(timer);
  }, [needCards, paletteKey]);
  const trail = (photos.length > 0 ? photos : cards).map((src) => ({ src }));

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
  // Lo que aparece en el menú: todo menos la portada y la cuenta regresiva.
  const chapters = shown.filter((id) => id !== 'hero' && id !== 'countdown');

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = rootRef.current?.querySelector<HTMLElement>(`#pt-${id}`);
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
      <header
        key="hero"
        id="pt-hero"
        className="pt-hero pt-hero-site"
        data-section="hero"
        data-pt-scrub=""
        tabIndex={-1}
      >
        <div className="pt-hero-stage">
          <div className="pt-hero-text">
            <p className="pt-label">
              {view.text(data.invitation.tagline) || t(`types.${data.type}`)}
            </p>
            <Names view={view} t={t} />
            <p className="pt-hero-date">
              {view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            {view.text(data.place) ? (
              <p className="pt-hero-place">{view.text(data.place)}</p>
            ) : null}
            {view.text(data.site.intro) ? (
              <p className="pt-hero-intro">{view.text(data.site.intro)}</p>
            ) : null}
          </div>
          <div className="pt-hero-bloom">
            <Bloom
              heart={
                cover ? (
                  <MediaFrame
                    media={frameMedia(cover, t('site.coverAlt', { title: view.title }))}
                    fallback={null}
                    aspect="1:1"
                    priority
                    lite={lite}
                    labels={mediaLabels}
                    sample={isSample(cover)}
                    sampleLabel={kit('media.sample')}
                  />
                ) : undefined
              }
            />
          </div>
          <p className="pt-scroll" aria-hidden="true">
            {t('common.scroll')}
          </p>
        </div>
      </header>
    ),

    countdown: () => (
      <section
        key="countdown"
        id="pt-countdown"
        className="pt-section pt-countdown"
        data-section="countdown"
        aria-label={titles.countdown}
        tabIndex={-1}
      >
        <p className="pt-label">{titles.countdown}</p>
        <Countdown view={view} t={t} />
      </section>
    ),

    venues: () => (
      <section
        key="venues"
        id="pt-venues"
        className="pt-section"
        data-section="venues"
        tabIndex={-1}
      >
        <SectionHead title={titles.venues ?? ''} intro={view.text(data.sections.venues.note)} />
        <VenueList data={data} view={view} t={t} />
      </section>
    ),

    story: () => (
      <section
        key="story"
        id="pt-story"
        className="pt-section pt-story"
        data-section="story"
        data-tone="blush"
        tabIndex={-1}
      >
        <ImageTrail images={trail} over className="pt-trail">
          <SectionHead title={titles.story ?? ''} intro={view.text(story.intro)} />
          <p className="pt-trail-hint" aria-hidden="true">
            {t('story.trailHint')}
          </p>
          <div className="pt-moments-wrap">
            <span className="pt-stem" aria-hidden="true">
              <span data-pt-grow="" />
            </span>
            <ol className="pt-moments">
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
                  <li key={index} className="pt-moment">
                    <figure className="pt-moment-photo" data-pt-rise="">
                      <MediaFrame
                        media={frameMedia(media, alt || view.text(milestone.title))}
                        fallback={<Vignette index={index} tone={index} />}
                        aspect="4:5"
                        lite={lite}
                        sample={isSample(media)}
                        sampleLabel={kit('media.sample')}
                      />
                      {media ? null : <figcaption className="mk-sr">{t('story.art')}</figcaption>}
                    </figure>
                    <div className="pt-moment-text" data-pt-rise="">
                      {milestone.label ? <p className="pt-moment-year">{milestone.label}</p> : null}
                      <h3 className="pt-h3">{view.text(milestone.title)}</h3>
                      {view.text(milestone.text) ? <p>{view.text(milestone.text)}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </ImageTrail>
      </section>
    ),

    schedule: () => (
      <section
        key="schedule"
        id="pt-schedule"
        className="pt-section"
        data-section="schedule"
        tabIndex={-1}
      >
        <SectionHead title={titles.schedule ?? ''} />
        <ol className="pt-schedule">
          {schedule.items.map((item, index) => {
            const venue = view.venueById(item.venueId);
            return (
              <li key={index} data-highlight={item.highlight ? '' : undefined} data-pt-rise="">
                <time>{view.time(item.time)}</time>
                <div>
                  <p className="pt-schedule-title">
                    {view.text(item.title)}
                    {item.highlight ? (
                      <span className="mk-sr"> · {t('schedule.highlight')}</span>
                    ) : null}
                  </p>
                  {view.text(item.detail) ? (
                    item.secret ? (
                      <details className="pt-secret">
                        <summary>{t('schedule.surprise')}</summary>
                        <p>{view.text(item.detail)}</p>
                      </details>
                    ) : (
                      <p className="pt-muted">{view.text(item.detail)}</p>
                    )
                  ) : null}
                  {venue ? <p className="pt-label">{venue.name}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    ),

    dressCode: () => (
      <section
        key="dressCode"
        id="pt-dressCode"
        className="pt-section pt-dress"
        data-section="dressCode"
        data-tone="blush"
        tabIndex={-1}
      >
        <SectionHead title={titles.dressCode ?? ''} />
        {view.text(dressCode.code) ? (
          <p className="pt-big" data-pt-rise="">
            {view.text(dressCode.code)}
          </p>
        ) : null}
        {view.text(dressCode.detail) ? (
          <p className="pt-lede" data-pt-rise="">
            {view.text(dressCode.detail)}
          </p>
        ) : null}
        {dressCode.suggestions.length > 0 ? (
          <ul className="pt-tags" data-pt-rise="">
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
            <div key={kind} className="pt-swatches" data-kind={kind} data-pt-rise="">
              <p className="pt-label">{t(`dressCode.${kind}`)}</p>
              <ul>
                {colors.map((color, index) => (
                  <li key={index}>
                    <span className="pt-swatch" style={{ backgroundColor: color.hex }} />
                    {view.text(color.name) || color.hex}
                  </li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </section>
    ),

    lodging: () => (
      <section
        key="lodging"
        id="pt-lodging"
        className="pt-section"
        data-section="lodging"
        tabIndex={-1}
      >
        <SectionHead title={titles.lodging ?? ''} intro={view.text(lodging.intro)} />
        <ul className="pt-cards">
          {lodging.items.map((item, index) => (
            <li key={index} data-pt-rise="">
              <h3 className="pt-h3">{item.name}</h3>
              {view.text(item.detail) ? <p className="pt-muted">{view.text(item.detail)}</p> : null}
              {item.code ? (
                <p className="pt-code">
                  <span className="pt-label">{t('lodging.code')}</span> {item.code}
                </p>
              ) : null}
              {item.url ? (
                <a className="pt-link" href={item.url} target="_blank" rel="noopener noreferrer">
                  {t('lodging.book')}
                  <span className="mk-sr"> · {item.name}</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    ),

    gifts: () => (
      <section key="gifts" id="pt-gifts" className="pt-section" data-section="gifts" tabIndex={-1}>
        <SectionHead title={titles.gifts ?? ''} intro={view.text(gifts.intro)} />
        <ul className="pt-cards">
          {gifts.items.map((gift, index) => (
            <li key={index} data-pt-rise="">
              <h3 className="pt-h3">{view.text(gift.title)}</h3>
              {view.text(gift.detail) ? <p className="pt-muted">{view.text(gift.detail)}</p> : null}
              {gift.url ? (
                <a className="pt-link" href={gift.url} target="_blank" rel="noopener noreferrer">
                  {t('gifts.open')}
                  <span className="mk-sr"> · {view.text(gift.title)}</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    ),

    notes: () => (
      <section key="notes" id="pt-notes" className="pt-section" data-section="notes" tabIndex={-1}>
        <SectionHead title={titles.notes ?? ''} />
        <div className="pt-notes" data-pt-rise="">
          {notes.items.map((note, index) => (
            <details key={index}>
              <summary>{view.text(note.title)}</summary>
              <p>{view.text(note.text)}</p>
            </details>
          ))}
        </div>
      </section>
    ),

    closing: () => (
      <section
        key="closing"
        id="pt-closing"
        className="pt-section pt-closing"
        data-section="closing"
        data-tone="blush"
        aria-label={titles.closing}
        tabIndex={-1}
      >
        <Bloom small className="pt-closing-bloom" />
        {view.text(closing.message) ? (
          <p className="pt-closing-text" data-pt-rise="">
            {view.text(closing.message)}
          </p>
        ) : null}
        {view.text(closing.signature) ? (
          <p className="pt-signature" data-pt-rise="">
            {view.text(closing.signature)}
          </p>
        ) : null}
      </section>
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
        <div className="pt-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>
        {level !== 'minimo' && !lite ? <PetalAir key={paletteKey} count={22} /> : null}

        <main>{shown.map((id) => sections[id]?.())}</main>

        {links.invitation || links.album ? (
          <nav className="pt-section pt-more" aria-label={t('site.kicker')}>
            {links.invitation ? (
              <a className="pt-button" href={links.invitation}>
                {t('site.invitationLink')}
              </a>
            ) : null}
            {links.album ? (
              <a className="pt-link" href={links.album}>
                {t('site.albumLink')}
              </a>
            ) : null}
          </nav>
        ) : null}

        {chapters.length > 1 ? (
          <nav className="pt-index" aria-label={t('common.indexLabel')} data-open={indexOpen}>
            <button
              type="button"
              className="pt-pill pt-index-button"
              aria-expanded={indexOpen}
              aria-controls="pt-index-list"
              onClick={() => setIndexOpen((open) => !open)}
            >
              {indexOpen ? t('common.closeIndex') : t('common.index')}
            </button>
            <ol id="pt-index-list" hidden={!indexOpen}>
              <li>
                <a href="#pt-hero" onClick={(event) => jump(event, 'hero')}>
                  {t('common.top')}
                </a>
              </li>
              {chapters.map((id) => (
                <li key={id}>
                  <a href={`#pt-${id}`} onClick={(event) => jump(event, id)}>
                    {titles[id]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <Curtain
          ref={curtainRef}
          variant="mask"
          mask={gustMask}
          duration={0.8}
          className="pt-curtain"
        >
          <Monogram initials={initials} />
        </Curtain>
      </MotionLevelProvider>
    </PieceRoot>
  );
}
