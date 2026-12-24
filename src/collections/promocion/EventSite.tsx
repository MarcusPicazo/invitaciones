'use client';

import { Fragment, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';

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
import { Rail } from '../_runtime/motion-kit/Rail';

import { Plate, PortraitArt } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion } from './motion';
import {
  Controls,
  Countdown,
  eventDateLine,
  Graduate,
  graduateOf,
  Marquee,
  Section,
  sectionCounter,
  Sweep,
  useSweep,
  Venues,
} from './shared';

import './theme.css';
import './site.css';

/**
 * Pieza 2 · página del evento de Promoción.
 *
 * La portada es el retrato de quien se gradúa junto a su nombre gigante. Después:
 * la línea de tiempo de la carrera (con una barra de capítulos al costado), las
 * voces de la familia (texto y, si hay audio, su transcripción), lugares,
 * programa y lo demás. Cada sección apagada o sin contenido desaparece sin
 * dejar hueco.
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

function SiteBody(props: PieceProps & { rootRef: RefObject<HTMLDivElement | null> }) {
  const { data, locale, links, branding, lite, mode, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const info = graduateOf(data, view, t);
  const { ref: sweepRef, play: playSweep, follow: followLink } = useSweep();
  const { story, voices, schedule, dressCode, gifts, lodging, notes, closing, countdown } =
    data.sections;

  // `level` vale `minimo` hasta que la pieza despierta (ver `useKitMotion`).
  useEntrances(rootRef, level, [locale, data]);

  const mediaLabels = { play: kit('media.play'), pause: kit('media.pause') };
  const sample = mode === 'demo';
  const portrait = slotToMedia(
    mediaForSlot(manifest, data.appearance, 'portrait')[0],
    t('site.portrait', { name: info.name }),
  );
  const timelineMedia = mediaForSlot(manifest, data.appearance, 'timeline');
  const voiceAudio = mediaForSlot(manifest, data.appearance, 'voices');

  const tagline = view.text(data.invitation.tagline) || t('hero.tagline');
  const place = view.text(data.place);
  const intro = view.text(data.site.intro);
  const classOf = t('common.classOf', { year: info.year });
  const next = sectionCounter(view);

  const stages = story.enabled
    ? story.milestones
        .map((milestone, index) => ({
          index,
          label: milestone.label ?? '',
          title: view.text(milestone.title),
          text: view.text(milestone.text),
          media:
            slotToMedia(timelineMedia[index], view.text(milestone.title)) ??
            (milestone.photo
              ? photoToMedia(
                  milestone.photo,
                  view.text(milestone.photo.alt) || view.text(milestone.title),
                )
              : undefined),
        }))
        .filter((stage) => stage.title)
    : [];
  const chapters = stages.map((stage, position) => ({
    id: `pr-stage-${stage.index}`,
    label: stage.label || view.number(position + 1),
  }));
  const spoken = voices.enabled
    ? voices.items
        .map((voice, index) => ({ ...voice, audio: voiceAudio[index] }))
        .filter((voice) => view.text(voice.text) || voice.audio?.kind === 'audio')
    : [];

  const sections: Record<string, () => ReactNode> = {
    hero: () => (
      <header key="hero" className="pr-hero pr-hero--site" data-section="hero">
        <p className="pr-hero__year" aria-hidden="true">
          {info.year}
        </p>
        <div className="pr-portrait">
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
        <div className="pr-hero__text">
          <p className="pr-label pr-hero__tagline">{tagline}</p>
          <Graduate info={info} />
          {info.degree ? <p className="pr-hero__degree">{info.degree}</p> : null}
          <p className="pr-label pr-hero__class">
            {[info.school, classOf].filter(Boolean).join(' · ')}
          </p>
          <p className="pr-hero__date">{eventDateLine(view, data, t)}</p>
          {place ? <p className="pr-hero__place">{place}</p> : null}
          {intro ? <p className="pr-text pr-hero__intro">{intro}</p> : null}
          {data.parents.length > 0 ? (
            <div className="pr-parents">
              <p className="pr-label">{t('people.parents')}</p>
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
        <Section key="countdown" id="countdown" number={next()} title={t('countdown.title')}>
          <Countdown view={view} t={t} />
        </Section>
      ) : null,

    story: () =>
      stages.length > 0 ? (
        <Section
          key="story"
          id="story"
          number={next()}
          title={view.text(story.heading) || t('story.title')}
          className="pr-story-section"
        >
          {view.text(story.intro) ? (
            <p className="pr-text pr-text--lead" data-rise="">
              {view.text(story.intro)}
            </p>
          ) : null}
          <ol className="pr-timeline">
            {stages.map((stage, position) => (
              <li
                key={stage.index}
                id={`pr-stage-${stage.index}`}
                className="pr-stage"
                tabIndex={-1}
              >
                {stage.label ? (
                  <p className="pr-stage__label" data-wipe="">
                    {stage.label}
                  </p>
                ) : null}
                <div className="pr-stage__body" data-rise="">
                  <div className="pr-stage__art">
                    {stage.media ? (
                      <MediaFrame
                        media={stage.media}
                        fallback={<Plate index={position} />}
                        aspect="4:3"
                        lite={lite}
                        labels={mediaLabels}
                        sample={sample}
                        sampleLabel={kit('media.sample')}
                      />
                    ) : (
                      <Plate index={position} />
                    )}
                  </div>
                  <h3 className="pr-stage__title">{stage.title}</h3>
                  {stage.text ? <p className="pr-text">{stage.text}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      ) : null,

    voices: () =>
      spoken.length > 0 ? (
        <Section
          key="voices"
          id="voices"
          number={next()}
          title={view.text(voices.heading) || t('voices.title')}
        >
          {view.text(voices.intro) ? (
            <p className="pr-text pr-text--lead" data-rise="">
              {view.text(voices.intro)}
            </p>
          ) : null}
          <ul className="pr-voices">
            {spoken.map((voice, index) => {
              const text = view.text(voice.text);
              const audio = voice.audio?.kind === 'audio' ? voice.audio : undefined;
              return (
                <li key={index} className="pr-voice" data-rise="">
                  <figure>
                    {audio ? (
                      <audio
                        className="pr-voice__audio"
                        controls
                        preload="none"
                        src={audio.src}
                        aria-label={t('voices.listen', { name: voice.name })}
                      />
                    ) : null}
                    {text ? (
                      <blockquote className="pr-voice__text">
                        {audio ? <p className="pr-label">{t('voices.transcript')}</p> : null}
                        <p>{text}</p>
                      </blockquote>
                    ) : null}
                    <figcaption className="pr-voice__who">
                      <strong>{voice.name}</strong>
                      {view.text(voice.role) ? <span>{view.text(voice.role)}</span> : null}
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null,

    venues: () => (
      <Venues
        key="venues"
        data={data}
        view={view}
        t={t}
        number={data.venues.length > 0 ? next() : undefined}
      />
    ),

    schedule: () =>
      schedule.enabled && schedule.items.length > 0 ? (
        <Section
          key="schedule"
          id="schedule"
          number={next()}
          title={view.text(schedule.heading) || t('schedule.title')}
        >
          <ol className="pr-schedule">
            {schedule.items.map((item, index) => {
              const venue = view.venueById(item.venueId);
              const detail = item.secret ? t('schedule.surprise') : view.text(item.detail);
              return (
                <li key={index} data-highlight={item.highlight ? '' : undefined} data-rise="">
                  <time>{view.time(item.time)}</time>
                  <div>
                    <h3>{view.text(item.title)}</h3>
                    {detail ? <p>{detail}</p> : null}
                    {venue ? <p className="pr-small">{venue.name}</p> : null}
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
          number={next()}
          title={view.text(dressCode.heading) || t('dressCode.title')}
        >
          {code ? (
            <p className="pr-big" data-rise="">
              {code}
            </p>
          ) : null}
          {detail ? (
            <p className="pr-text" data-rise="">
              {detail}
            </p>
          ) : null}
          {suggestions.length > 0 ? (
            <ul className="pr-chips" data-rise="">
              {suggestions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : null}
          {swatches.map((group) => (
            <div key={group.key} className="pr-swatches" data-rise="">
              <p className="pr-label">{t(`dressCode.${group.key}`)}</p>
              <ul>
                {group.colors.map((color, index) => (
                  <li key={index}>
                    <span
                      className="pr-swatches__dot"
                      style={{ '--pr-swatch': color.hex } as CSSProperties}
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

    gifts: () =>
      gifts.enabled && gifts.items.length > 0 ? (
        <Section
          key="gifts"
          id="gifts"
          number={next()}
          title={view.text(gifts.heading) || t('gifts.title')}
        >
          {view.text(gifts.intro) ? (
            <p className="pr-text" data-rise="">
              {view.text(gifts.intro)}
            </p>
          ) : null}
          <ul className="pr-cards">
            {gifts.items.map((gift, index) => (
              <li key={index} className="pr-card" data-rise="">
                <h3>{view.text(gift.title)}</h3>
                {view.text(gift.detail) ? <p>{view.text(gift.detail)}</p> : null}
                {gift.url ? (
                  <a
                    className="pr-link"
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
          number={next()}
          title={view.text(lodging.heading) || t('lodging.title')}
        >
          {view.text(lodging.intro) ? (
            <p className="pr-text" data-rise="">
              {view.text(lodging.intro)}
            </p>
          ) : null}
          <ul className="pr-cards">
            {lodging.items.map((item, index) => (
              <li key={index} className="pr-card" data-rise="">
                <h3>{item.name}</h3>
                {view.text(item.detail) ? <p>{view.text(item.detail)}</p> : null}
                {item.code ? (
                  <p className="pr-small">{t('lodging.code', { code: item.code })}</p>
                ) : null}
                {item.url ? (
                  <a
                    className="pr-link"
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
        <Section
          key="notes"
          id="notes"
          number={next()}
          title={view.text(notes.heading) || t('notes.title')}
        >
          <div className="pr-notes">
            {notes.items.map((note, index) => (
              <details key={index} className="pr-note" data-rise="">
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
        <section key="closing" className="pr-section pr-closing" data-section="closing">
          {message ? (
            <p className="pr-big" data-rise="">
              {message}
            </p>
          ) : null}
          {signature ? (
            <p className="pr-closing__signature" data-rise="">
              {signature}
            </p>
          ) : null}
        </section>
      );
    },
  };

  const shown = resolveSections(manifest, data.appearance).filter((section) => section.visible);

  return (
    <>
      <Sweep ref={sweepRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playSweep}
        label={t('common.controls')}
      />

      {chapters.length > 1 && shown.some((section) => section.id === 'story') ? (
        <Rail className="pr-rail" label={kit('rail.label')} chapters={chapters} />
      ) : null}

      <main className="pr-main">
        {shown.map((section, position) => (
          <Fragment key={section.id}>
            {sections[section.id]?.() ?? null}
            {position === 0 ? <Marquee words={[classOf, info.name, t('marquee.cheer')]} /> : null}
          </Fragment>
        ))}

        {links.invitation || links.album ? (
          <nav className="pr-section pr-more" aria-label={t('site.label')}>
            <div className="pr-more__links" data-rise="">
              {links.invitation ? (
                <a className="pr-button" href={links.invitation} onClick={followLink}>
                  {t('site.invitationLink')}
                </a>
              ) : null}
              {links.album ? (
                <a className="pr-button pr-button--ghost" href={links.album} onClick={followLink}>
                  {t('site.albumLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>

      {branding ? (
        <footer className="pr-footer">
          <a className="pr-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        </footer>
      ) : null}
    </>
  );
}
