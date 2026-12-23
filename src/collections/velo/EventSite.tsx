'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

import { mediaForSlot, resolveSections } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { MediaItem } from '../_contract/schema';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { Curtain, useCurtain } from '../_runtime/motion-kit/Curtain';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import type { MediaItem as FrameMedia } from '../_runtime/motion-kit/mediaFrame.logic';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { BrushEdge, CoverArt, Monogram, StoryArt } from './art';
import { brushMask } from './brush';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import {
  ChapterHead,
  Countdown,
  initialsOf,
  LanguageButton,
  Lines,
  MotionSwitch,
  Names,
  numericDate,
  useSettled,
  useVeloMotion,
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

/** Secciones que la portada flotante acompaña: lo que se lee justo después de la portada. */
const READING = new Set(['countdown', 'venues', 'schedule', 'dressCode']);

/**
 * Pieza 2: página del evento de Velo.
 *
 * La portada (foto o video del anfitrión) se descubre con un barrido, su
 * ventana se abre al bajar y luego se encoge a una miniatura que acompaña la
 * lectura. Cada capítulo empieza con una pincelada; la historia se cuenta en
 * cuadros con tres capas de profundidad. Un solo control flotante, el índice,
 * salta entre capítulos con una cortina de pincelada.
 */
export default function EventSite(props: PieceProps) {
  const { data, locale, links, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const motion = motionFromProps(props);
  const { level } = motion;
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const { ref: curtainRef, play: playCurtain } = useCurtain();
  const [indexOpen, setIndexOpen] = useState(false);
  const settled = useSettled();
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
  // Capítulos numerados: todo menos la portada y la cuenta regresiva.
  const chapters = shown.filter((id) => id !== 'hero' && id !== 'countdown');
  const numberOf = (id: string) =>
    view.number(chapters.indexOf(id) + 1, { minimumIntegerDigits: 2 });

  // La miniatura flotante acompaña la lectura hasta la última sección "de leer"
  // que sigue a la portada (o una pantalla y media, si no hay ninguna).
  const afterHero = shown.slice(shown.indexOf('hero') + 1);
  let pipEnd: string | undefined;
  for (const id of afterHero) {
    if (!READING.has(id)) break;
    pipEnd = id;
  }

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = rootRef.current?.querySelector<HTMLElement>(`#vl-${id}`);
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
      <header key="hero" id="vl-hero" className="vl-hero" data-section="hero" tabIndex={-1}>
        <div className="vl-hero-text">
          <p className="vl-label vl-hero-tag">
            {view.text(data.invitation.tagline) || t(`types.${data.type}`)}
          </p>
          <div className="vl-names-box" data-vl-drift="">
            <Names view={view} t={t} />
          </div>
          <div className="vl-hero-date">
            <p className="vl-date-num">{numericDate(view)}</p>
            <p className="vl-date-long">
              {view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            {view.text(data.place) ? <p className="vl-muted">{view.text(data.place)}</p> : null}
          </div>
          {view.text(data.site.intro) ? (
            <p className="vl-hero-intro">{view.text(data.site.intro)}</p>
          ) : null}
          <p className="vl-scroll" aria-hidden="true">
            {t('common.scroll')}
          </p>
        </div>
        <div className="vl-cover">
          <MediaFrame
            media={frameMedia(cover, t('site.coverAlt', { title: view.title }))}
            fallback={<CoverArt />}
            aspect="4:5"
            priority
            lite={lite}
            variant={settled ? 'pip' : 'inline'}
            pip={
              pipEnd
                ? { until: `#vl-${pipEnd}`, corner: 'bottom-right', margin: 14 }
                : { distance: 1.5, corner: 'bottom-right', margin: 14 }
            }
            labels={mediaLabels}
            sample={isSample(cover)}
            sampleLabel={kit('media.sample')}
          />
          <span className="vl-cover-window" data-vl-window="" aria-hidden="true" />
          <span className="vl-cover-veil" aria-hidden="true" />
        </div>
      </header>
    ),

    countdown: () => (
      <section
        key="countdown"
        id="vl-countdown"
        className="vl-section vl-countdown"
        data-section="countdown"
        aria-label={titles.countdown}
        tabIndex={-1}
      >
        <p className="vl-label">{titles.countdown}</p>
        <Countdown view={view} t={t} />
      </section>
    ),

    venues: () => (
      <section
        key="venues"
        id="vl-venues"
        className="vl-section"
        data-section="venues"
        tabIndex={-1}
      >
        <ChapterHead
          number={numberOf('venues')}
          title={titles.venues ?? ''}
          intro={view.text(data.sections.venues.note)}
        />
        <VenueList data={data} view={view} t={t} />
      </section>
    ),

    story: () => (
      <section
        key="story"
        id="vl-story"
        className="vl-section vl-story"
        data-section="story"
        data-tone="soft"
        tabIndex={-1}
      >
        <BrushEdge />
        <ChapterHead
          number={numberOf('story')}
          title={titles.story ?? ''}
          intro={view.text(story.intro)}
        />
        <ol className="vl-frames">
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
              <li key={index} className="vl-frame-row">
                <figure className="vl-frame" data-vl-frame="" data-vl-rise="">
                  <div className="vl-frame-mat">
                    <div className="vl-frame-layer" data-vl-depth="5" aria-hidden="true">
                      <StoryArt index={index} layer="bg" />
                    </div>
                    <div className="vl-frame-layer vl-frame-subject" data-vl-depth="11">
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
                      data-vl-depth="20"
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
                  {milestone.label ? (
                    <p className="vl-frame-year" aria-hidden="true">
                      {milestone.label}
                    </p>
                  ) : null}
                  <h3 className="vl-h3">
                    {milestone.label ? <span className="mk-sr">{milestone.label}: </span> : null}
                    {view.text(milestone.title)}
                  </h3>
                  {view.text(milestone.text) ? (
                    <p data-vl-rise="">{view.text(milestone.text)}</p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
        <BrushEdge flip />
      </section>
    ),

    schedule: () => (
      <section
        key="schedule"
        id="vl-schedule"
        className="vl-section"
        data-section="schedule"
        tabIndex={-1}
      >
        <ChapterHead number={numberOf('schedule')} title={titles.schedule ?? ''} />
        <ol className="vl-schedule">
          {schedule.items.map((item, index) => {
            const venue = view.venueById(item.venueId);
            return (
              <li key={index} data-highlight={item.highlight ? '' : undefined} data-vl-rise="">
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
                  {venue ? <p className="vl-label">{venue.name}</p> : null}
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
        id="vl-dressCode"
        className="vl-section vl-dress"
        data-section="dressCode"
        tabIndex={-1}
      >
        <ChapterHead number={numberOf('dressCode')} title={titles.dressCode ?? ''} />
        {view.text(dressCode.code) ? (
          <Lines as="p" className="vl-big" text={view.text(dressCode.code)} />
        ) : null}
        {view.text(dressCode.detail) ? (
          <p className="vl-lede" data-vl-rise="">
            {view.text(dressCode.detail)}
          </p>
        ) : null}
        {dressCode.suggestions.length > 0 ? (
          <ul className="vl-tags" data-vl-rise="">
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
              <p className="vl-label">{t(`dressCode.${kind}`)}</p>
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
    ),

    lodging: () => (
      <section
        key="lodging"
        id="vl-lodging"
        className="vl-section"
        data-section="lodging"
        tabIndex={-1}
      >
        <ChapterHead
          number={numberOf('lodging')}
          title={titles.lodging ?? ''}
          intro={view.text(lodging.intro)}
        />
        <ul className="vl-rows">
          {lodging.items.map((item, index) => (
            <li key={index} data-vl-rise="">
              <div>
                <h3 className="vl-h3">{item.name}</h3>
                {view.text(item.detail) ? (
                  <p className="vl-muted">{view.text(item.detail)}</p>
                ) : null}
                {item.code ? (
                  <p className="vl-code">
                    <span className="vl-label">{t('lodging.code')}</span> {item.code}
                  </p>
                ) : null}
              </div>
              {item.url ? (
                <a className="vl-link" href={item.url} target="_blank" rel="noopener noreferrer">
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
      <section key="gifts" id="vl-gifts" className="vl-section" data-section="gifts" tabIndex={-1}>
        <ChapterHead
          number={numberOf('gifts')}
          title={titles.gifts ?? ''}
          intro={view.text(gifts.intro)}
        />
        <ul className="vl-rows">
          {gifts.items.map((gift, index) => (
            <li key={index} data-vl-rise="">
              <div>
                <h3 className="vl-h3">{view.text(gift.title)}</h3>
                {view.text(gift.detail) ? (
                  <p className="vl-muted">{view.text(gift.detail)}</p>
                ) : null}
              </div>
              {gift.url ? (
                <a className="vl-link" href={gift.url} target="_blank" rel="noopener noreferrer">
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
      <section key="notes" id="vl-notes" className="vl-section" data-section="notes" tabIndex={-1}>
        <ChapterHead number={numberOf('notes')} title={titles.notes ?? ''} />
        <div className="vl-notes" data-vl-rise="">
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
        id="vl-closing"
        className="vl-section vl-closing"
        data-section="closing"
        data-tone="ink"
        aria-label={titles.closing}
        tabIndex={-1}
      >
        <BrushEdge />
        <Monogram initials={initials} />
        {view.text(closing.message) ? (
          <Lines as="p" className="vl-closing-text" text={view.text(closing.message)} />
        ) : null}
        {view.text(closing.signature) ? (
          <p className="vl-signature" data-vl-rise="">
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
        <div className="vl-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>{shown.map((id) => sections[id]?.())}</main>

        {links.invitation || links.album ? (
          <nav className="vl-section vl-more" aria-label={t('site.kicker')}>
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
        ) : null}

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

        {settled ? (
          <Curtain ref={curtainRef} variant="mask" mask={brushMask} className="vl-curtain">
            <Monogram initials={initials} />
          </Curtain>
        ) : null}
      </MotionLevelProvider>
    </PieceRoot>
  );
}
