'use client';

import { useRef, type ReactNode } from 'react';

import { mediaForSlot, resolveSections } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import type { MediaItem as FrameMedia } from '../_runtime/motion-kit/mediaFrame.logic';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';
import { Rail } from '../_runtime/motion-kit/Rail';

import { Atlas, Binary, Horizon, Plate, Spark } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import {
  Controls,
  Countdown,
  eventDateLine,
  initialsOf,
  Names,
  Section,
  StarCurtain,
  useConstelacionMotion,
  useKitMotion,
  useStarCurtain,
  VenueList,
} from './shared';
import { Sky } from './Sky';

import './theme.css';
import './site.css';

/** El riel cabe bien hasta ocho capítulos. */
const MAX_CHAPTERS = 8;

/**
 * Pieza 2 · página del evento de Constelación.
 *
 * Se lee como un atlas del cielo: cada sección es una lámina con su letra de
 * catálogo, y un riel de capítulos acompaña el descenso. La historia de la
 * pareja es una constelación (una estrella por momento) y la noche, una línea
 * de horas. Al final, la cámara aterriza en el horizonte del lugar de la boda.
 */
export default function EventSite(props: PieceProps) {
  const { data, locale, links, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const motion = useKitMotion(motionFromProps(props));
  const { level } = motion;
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useStarCurtain();
  const initials = initialsOf(view);
  const { story, schedule, dressCode, lodging, gifts, notes, closing, countdown } = data.sections;

  useConstelacionMotion(rootRef, level, [locale, data]);

  const storyMedia = mediaForSlot(manifest, data.appearance, 'story');
  const place = view.text(data.place);
  const intro = view.text(data.site.intro);

  // Qué secciones tienen algo que pintar, en el orden que eligió el anfitrión.
  const has: Record<string, boolean> = {
    hero: true,
    countdown: countdown.enabled,
    story: story.enabled && story.milestones.length > 0,
    venues: data.venues.length > 0,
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
    story: view.text(story.heading) || t('story.title'),
    venues: view.text(data.sections.venues.heading) || t('venues.title'),
    schedule: view.text(schedule.heading) || t('schedule.title'),
    dressCode: view.text(dressCode.heading) || t('dressCode.title'),
    lodging: view.text(lodging.heading) || t('lodging.title'),
    gifts: view.text(gifts.heading) || t('gifts.title'),
    notes: view.text(notes.heading) || t('notes.title'),
    closing: t('closing.title'),
  };
  // Láminas con letra de catálogo: todo menos la portada y la cuenta regresiva.
  const plates = shown.filter((id) => titles[id] !== undefined);
  const orderOf = (id: string) => plates.indexOf(id);
  const chapters = plates
    .slice(0, MAX_CHAPTERS)
    .map((id) => ({ id: `co-${id}`, label: titles[id] ?? '' }));

  const sections: Record<string, () => ReactNode> = {
    hero: () => (
      <header key="hero" id="co-hero" className="co-hero" data-section="hero" tabIndex={-1}>
        <Atlas className="co-hero__atlas" />
        <div className="co-hero__text" data-co-drift="-22">
          <p className="co-label">
            {view.text(data.invitation.tagline) || t(`types.${data.type}`)}
          </p>
          <Names view={view} and={t('common.and')} />
          <p className="co-hero__date">{eventDateLine(view, data, t)}</p>
          {place ? <p className="co-hero__place">{place}</p> : null}
          {intro ? <p className="co-hero__intro">{intro}</p> : null}
        </div>
        <p className="co-hero__hint" aria-hidden="true">
          <span className="co-hero__tilt co-hero__tilt--touch">{t('hero.tiltTouch')}</span>
          <span className="co-hero__tilt co-hero__tilt--mouse">{t('hero.tiltMouse')}</span>
          <span className="co-hero__scroll">{t('hero.scroll')}</span>
        </p>
      </header>
    ),

    countdown: () => (
      <Section key="countdown" id="countdown" className="co-countdown" label={t('countdown.title')}>
        <p className="co-label" data-co-rise="">
          {t('countdown.title')}
        </p>
        <Countdown view={view} t={t} />
      </Section>
    ),

    story: () => (
      <Section
        key="story"
        id="story"
        order={orderOf('story')}
        title={titles.story}
        lead={view.text(story.intro)}
      >
        <ol className="co-story">
          {story.milestones.map((milestone, index) => {
            const slot = storyMedia[index];
            const title = view.text(milestone.title);
            const media: FrameMedia | undefined =
              slot && slot.kind === 'image'
                ? { ...slot, kind: 'image', alt: title }
                : milestone.photo
                  ? {
                      kind: 'image',
                      src: milestone.photo.src,
                      width: milestone.photo.width,
                      height: milestone.photo.height,
                      alt: view.text(milestone.photo.alt) || title,
                    }
                  : undefined;
            return (
              <li key={index} data-co-rise="">
                <span className="co-story__node" aria-hidden="true">
                  <Spark />
                </span>
                <div className="co-story__plate">
                  <MediaFrame
                    media={media}
                    fallback={<Plate index={index} />}
                    aspect="4:5"
                    lite={lite}
                  />
                </div>
                <div className="co-story__text">
                  {milestone.label ? <p className="co-story__year">{milestone.label}</p> : null}
                  <h3 className="co-h3">{title}</h3>
                  {view.text(milestone.text) ? (
                    <p className="co-text">{view.text(milestone.text)}</p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </Section>
    ),

    venues: () => (
      <Section
        key="venues"
        id="venues"
        order={orderOf('venues')}
        title={titles.venues}
        lead={view.text(data.sections.venues.note)}
      >
        <VenueList data={data} view={view} t={t} />
      </Section>
    ),

    schedule: () => (
      <Section key="schedule" id="schedule" order={orderOf('schedule')} title={titles.schedule}>
        <ol className="co-schedule">
          {schedule.items.map((item, index) => {
            const venue = view.venueById(item.venueId);
            return (
              <li key={index} data-highlight={item.highlight ? '' : undefined} data-co-rise="">
                <time>{view.time(item.time)}</time>
                <span className="co-schedule__node" aria-hidden="true">
                  {item.highlight ? <Spark /> : null}
                </span>
                <div>
                  <p className="co-schedule__title">
                    {view.text(item.title)}
                    {item.highlight ? (
                      <span className="mk-sr"> · {t('schedule.highlight')}</span>
                    ) : null}
                  </p>
                  {view.text(item.detail) ? (
                    item.secret ? (
                      <details className="co-secret">
                        <summary>{t('schedule.surprise')}</summary>
                        <p>{view.text(item.detail)}</p>
                      </details>
                    ) : (
                      <p className="co-muted">{view.text(item.detail)}</p>
                    )
                  ) : null}
                  {venue ? <p className="co-label">{venue.name}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>
      </Section>
    ),

    dressCode: () => (
      <Section key="dressCode" id="dressCode" order={orderOf('dressCode')} title={titles.dressCode}>
        {view.text(dressCode.code) ? (
          <p className="co-big" data-co-rise="">
            {view.text(dressCode.code)}
          </p>
        ) : null}
        {view.text(dressCode.detail) ? (
          <p className="co-text" data-co-rise="">
            {view.text(dressCode.detail)}
          </p>
        ) : null}
        {dressCode.suggestions.length > 0 ? (
          <ul className="co-tags" data-co-rise="">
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
            <div key={kind} className="co-swatches" data-kind={kind} data-co-rise="">
              <p className="co-label">{t(`dressCode.${kind}`)}</p>
              <ul>
                {colors.map((color, index) => (
                  <li key={index}>
                    <span style={{ backgroundColor: color.hex }} />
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
      <Section
        key="lodging"
        id="lodging"
        order={orderOf('lodging')}
        title={titles.lodging}
        lead={view.text(lodging.intro)}
      >
        <ul className="co-rows">
          {lodging.items.map((item, index) => (
            <li key={index} data-co-rise="">
              <div>
                <h3 className="co-h3">{item.name}</h3>
                {view.text(item.detail) ? (
                  <p className="co-muted">{view.text(item.detail)}</p>
                ) : null}
                {item.code ? (
                  <p className="co-label">{t('lodging.code', { code: item.code })}</p>
                ) : null}
              </div>
              {item.url ? (
                <a
                  className="co-link"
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
    ),

    gifts: () => (
      <Section
        key="gifts"
        id="gifts"
        order={orderOf('gifts')}
        title={titles.gifts}
        lead={view.text(gifts.intro)}
      >
        <ul className="co-rows">
          {gifts.items.map((gift, index) => (
            <li key={index} data-co-rise="">
              <div>
                <h3 className="co-h3">{view.text(gift.title)}</h3>
                {view.text(gift.detail) ? (
                  <p className="co-muted">{view.text(gift.detail)}</p>
                ) : null}
              </div>
              {gift.url ? (
                <a
                  className="co-link"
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
    ),

    notes: () => (
      <Section key="notes" id="notes" order={orderOf('notes')} title={titles.notes}>
        <div className="co-notes" data-co-rise="">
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
      <Section
        key="closing"
        id="closing"
        className="co-closing"
        order={orderOf('closing')}
        title={titles.closing}
      >
        {view.text(closing.message) ? (
          <p className="co-text co-text--lead" data-co-rise="">
            {view.text(closing.message)}
          </p>
        ) : null}
        {view.text(closing.signature) ? (
          <p className="co-signature" data-co-rise="">
            {view.text(closing.signature)}
          </p>
        ) : null}
        <Binary initials={initials} />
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
        <Sky lite={lite} awake={level !== 'minimo'} />
        <StarCurtain ref={curtainRef} initials={initials} />

        <Controls
          data={data}
          locale={locale}
          onLocaleChange={onLocaleChange}
          play={playCurtain}
          label={t('common.controls')}
        />

        {chapters.length > 1 ? (
          <Rail className="co-rail" label={kit('rail.label')} chapters={chapters} />
        ) : null}

        <main className="co-main">{shown.map((id) => sections[id]?.())}</main>

        {links.invitation || links.album ? (
          <nav className="co-section co-more" aria-label={t('site.linksTitle')}>
            <p className="co-label" data-co-rise="">
              {t('site.linksTitle')}
            </p>
            <div className="co-more__links" data-co-rise="">
              {links.invitation ? (
                <a className="co-button" href={links.invitation} onClick={followLink}>
                  {t('site.invitationLink')}
                </a>
              ) : null}
              {links.album ? (
                <a className="co-button co-button--ghost" href={links.album} onClick={followLink}>
                  {t('site.albumLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}

        <footer className="co-landing">
          <Horizon label={t('closing.horizon')} />
        </footer>
      </MotionLevelProvider>
    </PieceRoot>
  );
}
