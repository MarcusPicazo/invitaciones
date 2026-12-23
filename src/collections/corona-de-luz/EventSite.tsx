'use client';

import {
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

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
import { useTilt } from '../_runtime/motion-kit/Tilt';

import { Glint, Plate, PortraitArt } from './art';
import { Crown } from './Crown';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion } from './motion';
import {
  Backdrop,
  Controls,
  Countdown,
  eventDateLine,
  Honoree,
  occasionOf,
  occasionText,
  Section,
  Shine,
  useShine,
  Venues,
} from './shared';

import './theme.css';
import './site.css';

/**
 * Pieza 2 · página del evento de Corona de Luz.
 *
 * La portada es el retrato de la festejada, coronado por la corona de luz (que
 * aquí también gira con el teléfono). Después: corte de honor en tarjetas de
 * colección, padrinos en tarjetas que se voltean, lugares, programa y lo demás.
 * Cada sección apagada o sin contenido desaparece sin dejar hueco.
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
const slotToMedia = (item: MediaItem | undefined, alt: string): FrameMedia | undefined =>
  item && item.kind !== 'audio' ? { ...item, kind: item.kind, alt } : undefined;

const noopSubscribe = () => () => {};
/** `false` en el servidor y al hidratar; `true` después. */
const useHydrated = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

/** Primera letra de un nombre, para el arte de una tarjeta sin foto. */
const initialOf = (name: string) => Array.from(name.trim())[0]?.toLocaleUpperCase() ?? '';

/**
 * Tarjeta de padrinos que se voltea con un toque (o con Enter / espacio): por
 * un lado dice de qué son padrinos y por el otro, quiénes son. Sin JavaScript
 * se ven los nombres: la tarjeta solo se "arma" boca abajo al hidratar.
 */
function FlipCard({ role, name }: { role: string; name: string }) {
  const [flipped, setFlipped] = useState(false);
  const hydrated = useHydrated();
  return (
    <button
      type="button"
      className="cdl-flip"
      aria-pressed={flipped}
      data-armed={hydrated ? '' : undefined}
      onClick={() => setFlipped((value) => !value)}
    >
      <span className="cdl-flip__face cdl-flip__face--front">
        <Glint />
        <span className="cdl-flip__role">{role}</span>
      </span>
      <span className="cdl-flip__face cdl-flip__face--back">
        <span className="cdl-flip__name">{name}</span>
        <span className="cdl-label" aria-hidden="true">
          {role}
        </span>
      </span>
    </button>
  );
}

function SiteBody(props: PieceProps & { rootRef: RefObject<HTMLDivElement | null> }) {
  const { data, locale, links, branding, lite, mode, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const o = occasionText(t, occasionOf(data));
  const { ref: shineRef, play: playShine, follow: followLink } = useShine();
  const courtRef = useRef<HTMLUListElement>(null);
  const { schedule, dressCode, gifts, lodging, notes, gallery, closing, countdown } = data.sections;

  // `level` vale `minimo` hasta que la pieza despierta (ver `useKitMotion`).
  useEntrances(rootRef, level, [locale, data]);
  // La corte de honor se ladea con el teléfono o con el cursor (solo en `cine`).
  useTilt(courtRef, { max: 20, smoothing: 0.08, disabled: lite });

  const mediaLabels = { play: kit('media.play'), pause: kit('media.pause') };
  const sample = mode === 'demo';
  const honoree = view.names[0] ?? view.title;
  const portrait = slotToMedia(
    mediaForSlot(manifest, data.appearance, 'portrait')[0],
    t('site.portrait', { name: honoree }),
  );
  const courtMedia = mediaForSlot(manifest, data.appearance, 'court');
  const court = [
    ...data.chambelanes.map((person) => ({ person, kind: 'escort' })),
    ...data.damas.map((person) => ({ person, kind: 'lady' })),
  ];
  const photoLabel = (index: number) => t('gallery.photo', { number: view.number(index + 1) });
  const galleryMedia: (FrameMedia | undefined)[] = [
    ...mediaForSlot(manifest, data.appearance, 'gallery').map((item, index) =>
      slotToMedia(item, photoLabel(index)),
    ),
    ...gallery.photos.map((photo, index) =>
      photoToMedia(photo, view.text(photo.alt) || photoLabel(index)),
    ),
  ]
    .filter(Boolean)
    .slice(0, 8);

  const tagline = view.text(data.invitation.tagline) || o('tagline');
  const place = view.text(data.place);
  const intro = view.text(data.site.intro);
  const awake = level !== 'minimo';

  const sections: Record<string, () => ReactNode> = {
    hero: () => (
      <header key="hero" className="cdl-hero cdl-hero--site" data-section="hero">
        <div className="cdl-portrait">
          <Crown awake={awake && !lite} label={t('crown.spin')} />
          <div className="cdl-portrait__frame">
            <MediaFrame
              media={portrait}
              fallback={<PortraitArt />}
              aspect="4:5"
              priority
              lite={lite}
              labels={mediaLabels}
              sample={sample && Boolean(portrait)}
              sampleLabel={kit('media.sample')}
            />
          </div>
        </div>
        <div className="cdl-hero__text">
          <p className="cdl-label cdl-hero__tagline">{tagline}</p>
          <Honoree data={data} view={view} and={t('common.and')} />
          <p className="cdl-hero__date">{eventDateLine(view, data, t)}</p>
          {place ? <p className="cdl-hero__place">{place}</p> : null}
          {intro ? <p className="cdl-text cdl-hero__intro">{intro}</p> : null}
          {data.parents.length > 0 ? (
            <div className="cdl-parents">
              <p className="cdl-label">{t('people.parents')}</p>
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

    court: () =>
      court.length > 0 ? (
        <Section
          key="court"
          id="court"
          title={t('court.title')}
          lead={t('court.lead')}
          className="cdl-court"
        >
          <ul ref={courtRef} className="cdl-collects">
            {court.map(({ person, kind }, index) => (
              <li
                key={index}
                className="cdl-collect"
                style={{ '--cdl-i': index % 4 } as CSSProperties}
                data-rise=""
              >
                <div className="cdl-collect__card">
                  <div className="cdl-collect__art">
                    <MediaFrame
                      media={slotToMedia(
                        courtMedia[index],
                        t('court.photo', { name: person.name }),
                      )}
                      fallback={
                        <div className="cdl-initial" aria-hidden="true">
                          <Plate index={index + 3} />
                          <span>{initialOf(person.name)}</span>
                        </div>
                      }
                      aspect="4:5"
                      lite={lite}
                      labels={mediaLabels}
                      sample={sample && Boolean(courtMedia[index])}
                      sampleLabel={kit('media.sample')}
                    />
                    <span className="cdl-collect__sheen" aria-hidden="true" />
                  </div>
                  <p className="cdl-collect__no">
                    {t('court.number', {
                      number: view.number(index + 1),
                      total: view.number(court.length),
                    })}
                  </p>
                  <h3 className="cdl-collect__name">{person.name}</h3>
                  <p className="cdl-label">{view.text(person.role) || o(kind)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      ) : null,

    godparents: () =>
      data.godparents.length > 0 ? (
        <Section
          key="godparents"
          id="godparents"
          title={t('godparents.title')}
          lead={t('godparents.lead')}
        >
          <ul className="cdl-flips">
            {data.godparents.map((person, index) => (
              <li key={index} data-rise="">
                <FlipCard
                  role={view.text(person.role) || t('godparents.card')}
                  name={person.name}
                />
              </li>
            ))}
          </ul>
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
          <ol className="cdl-schedule">
            {schedule.items.map((item, index) => {
              const venue = view.venueById(item.venueId);
              const detail = item.secret ? t('schedule.surprise') : view.text(item.detail);
              return (
                <li key={index} data-highlight={item.highlight ? '' : undefined} data-rise="">
                  <time>{view.time(item.time)}</time>
                  <div>
                    <h3>{view.text(item.title)}</h3>
                    {detail ? <p>{detail}</p> : null}
                    {venue ? <p className="cdl-small">{venue.name}</p> : null}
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
            <p className="cdl-big" data-rise="">
              {code}
            </p>
          ) : null}
          {detail ? (
            <p className="cdl-text cdl-text--center" data-rise="">
              {detail}
            </p>
          ) : null}
          {suggestions.length > 0 ? (
            <ul className="cdl-chips" data-rise="">
              {suggestions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : null}
          {swatches.map((group) => (
            <div key={group.key} className="cdl-swatches" data-rise="">
              <p className="cdl-label">{t(`dressCode.${group.key}`)}</p>
              <ul>
                {group.colors.map((color, index) => (
                  <li key={index}>
                    <span
                      className="cdl-swatches__dot"
                      style={{ '--cdl-swatch': color.hex } as CSSProperties}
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
          className="cdl-gallery"
        >
          <ul className="cdl-wall">
            {(galleryMedia.length > 0
              ? galleryMedia
              : Array.from<FrameMedia | undefined>({ length: 6 })
            ).map((media, index) => (
              <li key={index} className="cdl-frame" data-rise="">
                <MediaFrame
                  media={media}
                  fallback={<Plate index={index} />}
                  aspect="4:5"
                  lite={lite}
                  labels={mediaLabels}
                  sample={sample && Boolean(media)}
                  sampleLabel={kit('media.sample')}
                />
              </li>
            ))}
          </ul>
        </Section>
      ) : null,

    gifts: () =>
      gifts.enabled && gifts.items.length > 0 ? (
        <Section key="gifts" id="gifts" title={view.text(gifts.heading) || t('gifts.title')}>
          {view.text(gifts.intro) ? (
            <p className="cdl-text cdl-text--center" data-rise="">
              {view.text(gifts.intro)}
            </p>
          ) : null}
          <ul className="cdl-cards">
            {gifts.items.map((gift, index) => (
              <li key={index} className="cdl-card" data-rise="">
                <h3>{view.text(gift.title)}</h3>
                {view.text(gift.detail) ? <p>{view.text(gift.detail)}</p> : null}
                {gift.url ? (
                  <a
                    className="cdl-link"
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
            <p className="cdl-text cdl-text--center" data-rise="">
              {view.text(lodging.intro)}
            </p>
          ) : null}
          <ul className="cdl-cards">
            {lodging.items.map((item, index) => (
              <li key={index} className="cdl-card" data-rise="">
                <h3>{item.name}</h3>
                {view.text(item.detail) ? <p>{view.text(item.detail)}</p> : null}
                {item.code ? (
                  <p className="cdl-small">{t('lodging.code', { code: item.code })}</p>
                ) : null}
                {item.url ? (
                  <a
                    className="cdl-link"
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
          <div className="cdl-notes">
            {notes.items.map((note, index) => (
              <details key={index} className="cdl-note" data-rise="">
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
        <Section key="closing" id="closing" title={o('closing')} className="cdl-closing">
          {message ? (
            <p className="cdl-text cdl-text--lead" data-rise="">
              {message}
            </p>
          ) : null}
          {signature ? (
            <p className="cdl-closing__signature" data-rise="">
              {signature}
            </p>
          ) : null}
        </Section>
      );
    },
  };

  return (
    <>
      <Backdrop lite={lite} awake={awake} />
      <Shine ref={shineRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playShine}
        label={t('common.controls')}
      />

      <main className="cdl-main">
        {resolveSections(manifest, data.appearance)
          .filter((section) => section.visible)
          .map((section) => sections[section.id]?.() ?? null)}

        {links.invitation || links.album ? (
          <nav className="cdl-section cdl-more" aria-label={t('site.label')}>
            <div className="cdl-more__links" data-rise="">
              {links.invitation ? (
                <a className="cdl-button" href={links.invitation} onClick={followLink}>
                  {t('site.invitationLink')}
                </a>
              ) : null}
              {links.album ? (
                <a className="cdl-button cdl-button--ghost" href={links.album} onClick={followLink}>
                  {t('site.albumLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>

      {branding ? (
        <footer className="cdl-footer">
          <a className="cdl-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        </footer>
      ) : null}
    </>
  );
}
