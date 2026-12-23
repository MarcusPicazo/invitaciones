'use client';

import { useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';

import { mediaForSlot, resolveSections } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { MediaItem, Photo } from '../_contract/schema';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import type { MediaItem as FrameMedia } from '../_runtime/motion-kit/mediaFrame.logic';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import {
  MotionLevelProvider,
  motionFromProps,
  useMotionLevel,
} from '../_runtime/motion-kit/MotionLevel';

import { Moon, Plate, StringLights } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useJardinMotion, useKitMotion } from './motion';
import {
  Controls,
  Countdown,
  eventDateLine,
  Garden,
  LeafCurtain,
  Names,
  Section,
  useLeafCurtain,
  Venues,
} from './shared';

import './theme.css';

/**
 * Pieza 2 · página del evento de Jardín Nocturno.
 *
 * Es el mismo jardín, recorrido entero: historia, lugares, programa, vestimenta,
 * galería, regalos, hospedaje y notas. Cada sección que el anfitrión apagó o
 * dejó sin contenido desaparece sin dejar hueco.
 */
export default function EventSite(props: PieceProps) {
  const motion = useKitMotion(motionFromProps(props));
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
        <SiteBody {...props} rootRef={rootRef} />
      </MotionLevelProvider>
    </PieceRoot>
  );
}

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

function SiteBody(props: PieceProps & { rootRef: RefObject<HTMLDivElement | null> }) {
  const { data, locale, links, branding, lite, mode, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useLeafCurtain();
  const { story, schedule, dressCode, gifts, lodging, notes, gallery, closing, countdown } =
    data.sections;

  // `level` vale `minimo` hasta que el jardín despierta (ver `useKitMotion`).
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
    <div className="jn-frame" data-leaf="">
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
  const place = view.text(data.place);
  const intro = view.text(data.site.intro);
  const people = [
    { key: 'parents', list: data.parents },
    { key: 'godparents', list: data.godparents },
  ].filter((group) => group.list.length > 0);

  const sections: Record<string, () => ReactNode> = {
    hero: () => (
      <header key="hero" className="jn-hero jn-hero--site" data-section="hero">
        <Moon />
        <p className="jn-label jn-hero__tagline">{tagline}</p>
        <Names view={view} and={t('common.and')} />
        <p className="jn-hero__date">{eventDateLine(view, data, t)}</p>
        {place ? <p className="jn-hero__place">{place}</p> : null}
        {intro ? <p className="jn-text jn-text--lead jn-hero__intro">{intro}</p> : null}
        {people.length > 0 ? (
          <div className="jn-people">
            {people.map((group) => (
              <div key={group.key} className="jn-people__group">
                <p className="jn-label">{t(`people.${group.key}`)}</p>
                <ul>
                  {group.list.map((person, index) => (
                    <li key={index}>
                      <span>{person.name}</span>
                      {view.text(person.role) ? <small>{view.text(person.role)}</small> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
      </header>
    ),

    countdown: () =>
      countdown.enabled ? (
        <Section key="countdown" id="countdown" title={t('countdown.title')}>
          <Countdown view={view} t={t} />
        </Section>
      ) : null,

    story: () =>
      story.enabled && story.milestones.length > 0 ? (
        <Section
          key="story"
          id="story"
          title={view.text(story.heading) || t('story.title')}
          className="jn-story"
        >
          {view.text(story.intro) ? (
            <p className="jn-text jn-text--center" data-rise="">
              {view.text(story.intro)}
            </p>
          ) : null}
          <ol className="jn-chapters">
            {story.milestones.map((milestone, index) => {
              const title = view.text(milestone.title);
              const fromSlot = storyMedia[index];
              const media = fromSlot
                ? slotToMedia(fromSlot, title)[0]
                : milestone.photo
                  ? photoToMedia(milestone.photo, view.text(milestone.photo.alt) || title)
                  : undefined;
              return (
                <li key={index} className="jn-chapter">
                  {frame(media, index)}
                  <div className="jn-chapter__text" data-rise="">
                    <p className="jn-label">
                      {milestone.label || t('story.chapter', { number: view.number(index + 1) })}
                    </p>
                    <h3 className="jn-chapter__title">{title}</h3>
                    {view.text(milestone.text) ? (
                      <p className="jn-text">{view.text(milestone.text)}</p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>
      ) : null,

    venues: () => <Venues key="venues" data={data} view={view} t={t} />,

    schedule: () =>
      schedule.enabled && schedule.items.length > 0 ? (
        <Section
          key="schedule"
          id="schedule"
          title={view.text(schedule.heading) || t('schedule.title')}
        >
          <ol className="jn-schedule">
            {schedule.items.map((item, index) => {
              const venue = view.venueById(item.venueId);
              return (
                <li key={index} data-highlight={item.highlight ? '' : undefined} data-rise="">
                  <time>{view.time(item.time)}</time>
                  <div>
                    <h3>{view.text(item.title)}</h3>
                    {view.text(item.detail) ? <p>{view.text(item.detail)}</p> : null}
                    {venue ? <p className="jn-schedule__venue">{venue.name}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>
      ) : null,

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
      return (
        <Section
          key="dressCode"
          id="dressCode"
          title={view.text(dressCode.heading) || t('dressCode.title')}
        >
          {code ? (
            <p className="jn-big" data-rise="">
              {code}
            </p>
          ) : null}
          {detail ? (
            <p className="jn-text jn-text--center" data-rise="">
              {detail}
            </p>
          ) : null}
          {suggestions.length > 0 ? (
            <ul className="jn-chips" data-rise="">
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
        </Section>
      );
    },

    gallery: () =>
      gallery.enabled ? (
        <Section
          key="gallery"
          id="gallery"
          title={view.text(gallery.heading) || t('gallery.title')}
          className="jn-gallery"
        >
          <ul className="jn-wall">
            {(galleryMedia.length > 0
              ? galleryMedia
              : Array.from<FrameMedia | undefined>({ length: 6 })
            ).map((media, index) => (
              <li key={index}>{frame(media, index + 2)}</li>
            ))}
          </ul>
        </Section>
      ) : null,

    gifts: () =>
      gifts.enabled && gifts.items.length > 0 ? (
        <Section key="gifts" id="gifts" title={view.text(gifts.heading) || t('gifts.title')}>
          {view.text(gifts.intro) ? (
            <p className="jn-text jn-text--center" data-rise="">
              {view.text(gifts.intro)}
            </p>
          ) : null}
          <ul className="jn-cards">
            {gifts.items.map((gift, index) => (
              <li key={index} className="jn-card jn-card--small" data-rise="">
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
        </Section>
      ) : null,

    lodging: () =>
      lodging.enabled && lodging.items.length > 0 ? (
        <Section
          key="lodging"
          id="lodging"
          title={view.text(lodging.heading) || t('lodging.title')}
        >
          {view.text(lodging.intro) ? (
            <p className="jn-text jn-text--center" data-rise="">
              {view.text(lodging.intro)}
            </p>
          ) : null}
          <ul className="jn-cards">
            {lodging.items.map((place, index) => (
              <li key={index} className="jn-card jn-card--small" data-rise="">
                <h3>{place.name}</h3>
                {view.text(place.detail) ? <p>{view.text(place.detail)}</p> : null}
                {place.code ? (
                  <p className="jn-card__code">{t('lodging.code', { code: place.code })}</p>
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
          </ul>
        </Section>
      ) : null,

    notes: () =>
      notes.enabled && notes.items.length > 0 ? (
        <Section key="notes" id="notes" title={view.text(notes.heading) || t('notes.title')}>
          <div className="jn-notes">
            {notes.items.map((note, index) => (
              <details key={index} className="jn-note" data-rise="">
                <summary>{view.text(note.title)}</summary>
                <p>{view.text(note.text)}</p>
              </details>
            ))}
          </div>
        </Section>
      ) : null,

    closing: () => {
      const message = view.text(closing.message);
      const signature = view.text(closing.signature);
      if (!closing.enabled || !(message || signature)) return null;
      return (
        <section key="closing" className="jn-section jn-closing" data-section="closing">
          <StringLights />
          <h2 className="jn-title">
            <span data-lift="">{t('closing.title')}</span>
          </h2>
          {message ? (
            <p className="jn-text jn-text--lead" data-rise="">
              {message}
            </p>
          ) : null}
          {signature ? (
            <p className="jn-closing__signature" data-rise="">
              {signature}
            </p>
          ) : null}
        </section>
      );
    },
  };

  return (
    <>
      <Garden lite={lite} awake={level !== 'minimo'} />
      <LeafCurtain ref={curtainRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playCurtain}
        label={t('common.controls')}
      />

      <main className="jn-main">
        {resolveSections(manifest, data.appearance)
          .filter((section) => section.visible)
          .map((section) => sections[section.id]?.() ?? null)}

        {links.invitation || links.album ? (
          <nav className="jn-section jn-more" aria-label={t('site.label')}>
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
      </main>

      {branding ? (
        <footer className="jn-footer">
          <a className="jn-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        </footer>
      ) : null}
    </>
  );
}
