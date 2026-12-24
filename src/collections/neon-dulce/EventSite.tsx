'use client';

import { useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';

import { mediaForSlot, resolveSections } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import {
  MotionLevelProvider,
  motionFromProps,
  useMotionLevel,
} from '../_runtime/motion-kit/MotionLevel';

import { DOODLE_NAMES, Neon, SignArt, type DoodleName } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion } from './motion';
import { PhotoGrid, type GridPhoto } from './PhotoGrid';
import {
  Backdrop,
  Blackout,
  Controls,
  Countdown,
  eventDateLine,
  Marquee,
  marqueeItems,
  NeonName,
  occasionOf,
  occasionText,
  Section,
  useBlackout,
  Venues,
} from './shared';

import './theme.css';
import './site.css';

/**
 * Pieza 2 · página del evento de Neón Dulce.
 *
 * La portada es la foto o el video corto de la festejada (o, si no hay, el
 * letrero de neón con su número). Entre secciones corren marquesinas, y el muro
 * de fotos se arrastra, se acerca y esconde una lámina secreta. Cada sección
 * apagada o sin contenido desaparece sin dejar hueco.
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

function SiteBody(props: PieceProps & { rootRef: RefObject<HTMLDivElement | null> }) {
  const { data, locale, links, branding, lite, mode, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const o = occasionText(t, occasionOf(data));
  const { ref: blackoutRef, play: playBlackout, follow: followLink } = useBlackout();
  const { schedule, dressCode, gifts, lodging, notes, gallery, closing, countdown, music } =
    data.sections;

  // `level` vale `minimo` hasta que la pieza despierta (ver `useKitMotion`).
  useEntrances(rootRef, level, [locale, data]);

  const honoree = view.names[0] ?? view.title;
  const coverItem = mediaForSlot(manifest, data.appearance, 'cover')[0];
  const cover =
    coverItem && coverItem.kind !== 'audio'
      ? { ...coverItem, kind: coverItem.kind, alt: t('site.cover', { name: honoree }) }
      : undefined;
  const photoLabel = (index: number) => t('gallery.photo', { number: view.number(index + 1) });
  const photos: GridPhoto[] = [
    ...mediaForSlot(manifest, data.appearance, 'grid').map((item, index) => ({
      src: item.src,
      alt: photoLabel(index),
    })),
    ...gallery.photos.map((photo, index) => ({
      src: photo.src,
      alt: view.text(photo.alt) || photoLabel(index),
    })),
  ].slice(0, 12);
  const crew = [
    ...data.damas.map((person) => ({ person, kind: 'lady' })),
    ...data.chambelanes.map((person) => ({ person, kind: 'escort' })),
  ];

  const tagline = view.text(data.invitation.tagline) || o('tagline');
  const place = view.text(data.place);
  const intro = view.text(data.site.intro);
  const marquee = marqueeItems(view, data, o('marquee'), t('common.and'));

  const sections: Record<string, () => ReactNode> = {
    hero: () => (
      <header key="hero" className="nd-hero nd-hero--site" data-section="hero">
        <div className="nd-cover">
          {cover ? (
            <MediaFrame
              media={cover}
              fallback={<SignArt number={o('number')} />}
              aspect="4:5"
              priority
              lite={lite}
              variant={cover.kind === 'video' ? 'pip' : 'inline'}
              pip={{ until: '[data-section="venues"]' }}
              labels={{ play: kit('media.play'), pause: kit('media.pause') }}
              sample={mode === 'demo'}
              sampleLabel={kit('media.sample')}
            />
          ) : (
            <SignArt number={o('number')} />
          )}
        </div>
        <div className="nd-hero__text">
          <p className="nd-label">{tagline}</p>
          <NeonName data={data} view={view} and={t('common.and')} />
          <p className="nd-hero__date">{eventDateLine(view, data, t)}</p>
          {place ? <p className="nd-hero__place">{place}</p> : null}
          {intro ? <p className="nd-text nd-hero__intro">{intro}</p> : null}
          {data.parents.length > 0 ? (
            <div className="nd-parents">
              <p className="nd-label">{t('people.parents')}</p>
              <ul>
                {data.parents.map((person, index) => (
                  <li key={index}>{person.name}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </header>
    ),

    countdown: () =>
      countdown.enabled ? (
        <Section key="countdown" id="countdown" title={o('countdown')}>
          <Countdown view={view} t={t} title={o('countdown')} done={o('today')} />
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
          <ol className="nd-schedule">
            {schedule.items.map((item, index) => {
              const venue = view.venueById(item.venueId);
              const detail = item.secret ? t('schedule.surprise') : view.text(item.detail);
              return (
                <li key={index} data-highlight={item.highlight ? '' : undefined} data-rise="">
                  <time>{view.time(item.time)}</time>
                  <div>
                    <h3>{view.text(item.title)}</h3>
                    {detail ? <p>{detail}</p> : null}
                    {venue ? <p className="nd-small">{venue.name}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>
      ) : null,

    court: () =>
      crew.length > 0 ? (
        <Section key="court" id="court" title={o('court')} lead={o('courtLead')}>
          <ul className="nd-crew">
            {crew.map(({ person, kind }, index) => (
              <li key={index} className="nd-crew__card" data-rise="">
                <Neon
                  name={DOODLE_NAMES[index % DOODLE_NAMES.length] as DoodleName}
                  tone={index % 2 ? 2 : 1}
                />
                <h3>{person.name}</h3>
                <p className="nd-label">{view.text(person.role) || o(kind)}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null,

    gallery: () =>
      gallery.enabled ? (
        <Section
          key="gallery"
          id="gallery"
          title={view.text(gallery.heading) || t('gallery.title')}
          lead={t('gallery.lead')}
          className="nd-gallery"
        >
          <PhotoGrid photos={photos} t={t} lite={lite} />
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
            <p className="nd-big" data-rise="">
              {code}
            </p>
          ) : null}
          {detail ? (
            <p className="nd-text nd-text--center" data-rise="">
              {detail}
            </p>
          ) : null}
          {suggestions.length > 0 ? (
            <ul className="nd-chips" data-rise="">
              {suggestions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : null}
          {swatches.map((group) => (
            <div key={group.key} className="nd-swatches" data-rise="">
              <p className="nd-label">{t(`dressCode.${group.key}`)}</p>
              <ul>
                {group.colors.map((color, index) => (
                  <li key={index}>
                    <span
                      className="nd-swatches__dot"
                      style={{ '--nd-swatch': color.hex } as CSSProperties}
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

    music: () => {
      const text = view.text(music.intro);
      const url = music.playlistUrl ?? music.trackUrl;
      if (!music.enabled || !(text || url || music.playlist.length)) return null;
      return (
        <Section key="music" id="music" title={view.text(music.heading) || t('music.title')}>
          {text ? (
            <p className="nd-text nd-text--center" data-rise="">
              {text}
            </p>
          ) : null}
          {music.playlist.length > 0 ? (
            <ol className="nd-playlist" data-rise="">
              {music.playlist.map((song, index) => (
                <li key={index}>
                  <strong>{song.title}</strong>
                  {song.artist ? <span>{song.artist}</span> : null}
                </li>
              ))}
            </ol>
          ) : null}
          {url ? (
            <a
              className="nd-button nd-button--ghost"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              data-rise=""
            >
              {t('music.open')}
            </a>
          ) : null}
        </Section>
      );
    },

    gifts: () =>
      gifts.enabled && gifts.items.length > 0 ? (
        <Section key="gifts" id="gifts" title={view.text(gifts.heading) || t('gifts.title')}>
          {view.text(gifts.intro) ? (
            <p className="nd-text nd-text--center" data-rise="">
              {view.text(gifts.intro)}
            </p>
          ) : null}
          <ul className="nd-cards">
            {gifts.items.map((gift, index) => (
              <li key={index} className="nd-card" data-rise="">
                <h3>{view.text(gift.title)}</h3>
                {view.text(gift.detail) ? <p>{view.text(gift.detail)}</p> : null}
                {gift.url ? (
                  <a
                    className="nd-link"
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
            <p className="nd-text nd-text--center" data-rise="">
              {view.text(lodging.intro)}
            </p>
          ) : null}
          <ul className="nd-cards">
            {lodging.items.map((item, index) => (
              <li key={index} className="nd-card" data-rise="">
                <h3>{item.name}</h3>
                {view.text(item.detail) ? <p>{view.text(item.detail)}</p> : null}
                {item.code ? (
                  <p className="nd-small">{t('lodging.code', { code: item.code })}</p>
                ) : null}
                {item.url ? (
                  <a
                    className="nd-link"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('lodging.bookOf', { name: item.name })}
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
          <div className="nd-notes">
            {notes.items.map((note, index) => (
              <details key={index} className="nd-note" data-rise="">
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
        <Section key="closing" id="closing" title={o('closing')} className="nd-closing">
          {message ? (
            <p className="nd-text nd-text--lead" data-rise="">
              {message}
            </p>
          ) : null}
          {signature ? (
            <p className="nd-closing__signature nd-lit" data-rise="">
              {signature}
            </p>
          ) : null}
        </Section>
      );
    },
  };

  const visible = resolveSections(manifest, data.appearance)
    .filter((section) => section.visible)
    .map((section) => ({ id: section.id, node: sections[section.id]?.() ?? null }))
    .filter((section) => section.node);

  return (
    <>
      <Backdrop />
      <Blackout ref={blackoutRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playBlackout}
        label={t('common.controls')}
      />

      <main className="nd-main">
        {visible.map((section, index) => [
          section.node,
          // Marquesinas: una tras la portada y otra a media página.
          index === 0 || index === Math.ceil(visible.length / 2) ? (
            <Marquee key={`marquee-${section.id}`} items={marquee} reverse={index > 0} />
          ) : null,
        ])}

        {links.invitation || links.album ? (
          <nav className="nd-section nd-more" aria-label={t('site.label')}>
            <div className="nd-more__links" data-rise="">
              {links.invitation ? (
                <a className="nd-button" href={links.invitation} onClick={followLink}>
                  {t('site.invitationLink')}
                </a>
              ) : null}
              {links.album ? (
                <a className="nd-button nd-button--ghost" href={links.album} onClick={followLink}>
                  {t('site.albumLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>

      {branding ? (
        <footer className="nd-footer">
          <a className="nd-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        </footer>
      ) : null}
    </>
  );
}
