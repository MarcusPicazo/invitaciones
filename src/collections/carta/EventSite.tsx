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
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { Flourish, Postmark, Seal, Sketch, Stamp } from './art';
import { fontClassName } from './fonts';
import { leafMask } from './leaf';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import {
  Countdown,
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  numericDate,
  PageHead,
  useCartaMotion,
  useSettled,
  VenueList,
} from './shared';

import './theme.css';
import './site.css';

/** Un medio del evento como lo pide `MediaFrame` (los audios no se pintan). */
const frameMedia = (media: MediaItem | undefined, alt: string): FrameMedia | undefined =>
  media && media.kind !== 'audio' ? { ...media, kind: media.kind, alt } : undefined;

/**
 * Pieza 2: página del evento de Carta.
 *
 * Es un cuaderno de espiral. Cada sección es una hoja: al terminar de leerla,
 * la hoja gira sobre la espiral y deja ver la siguiente (en `cine`; en `suave`
 * las hojas pasan sin girar). La historia se cuenta en polaroids pegadas con
 * cinta, y su color pasa de frío a cálido conforme avanza. El índice salta de
 * página con la transición propia: una hoja que pasa por encima.
 */
export default function EventSite(props: PieceProps) {
  const { data, locale, links, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const motion = motionFromProps(props);
  const { level } = motion;
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const { ref: curtainRef, play: playCurtain } = useCurtain();
  const [indexOpen, setIndexOpen] = useState(false);
  const settled = useSettled();
  const initials = initialsOf(view);
  const { story, schedule, dressCode, lodging, gifts, notes, closing, countdown } = data.sections;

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

  useCartaMotion(rootRef, level, [locale, shown.join()]);

  // El índice se cierra con Escape.
  useEffect(() => {
    if (!indexOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIndexOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [indexOpen]);

  const polaroids = mediaForSlot(manifest, data.appearance, 'polaroids');

  const titles: Record<string, string> = {
    hero: t('common.top'),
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
  // Las hojas se numeran de corrido; la portada no lleva número.
  const pages = shown.filter((id) => id !== 'hero');
  const numberOf = (id: string) => view.number(pages.indexOf(id) + 1, { minimumIntegerDigits: 2 });
  const labelOf = (id: string) => t('common.page', { number: numberOf(id) });

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = rootRef.current?.querySelector<HTMLElement>(`#ca-${id}`);
    if (!target) return;
    event.preventDefault();
    setIndexOpen(false);
    void playCurtain(() => {
      // Con la hoja tapando la pantalla se calculan todas las páginas (las
      // lejanas estaban en espera): así el salto cae justo donde debe.
      if (rootRef.current) rootRef.current.dataset.caAll = '';
      target.scrollIntoView({ block: 'start' });
      target.focus({ preventScroll: true });
    });
  };

  /** Una hoja del cuaderno. La de encima tapa a la siguiente mientras gira. */
  const page = (id: string, className: string, children: ReactNode, label?: string) => (
    <section
      key={id}
      id={`ca-${id}`}
      className={`ca-page ${className}`}
      data-section={id}
      data-ca-leaf=""
      aria-label={label}
      tabIndex={-1}
      style={{ zIndex: shown.length - shown.indexOf(id) }}
    >
      <div className="ca-sheet">
        <div className="ca-sheet-body">{children}</div>
        {id === 'hero' ? null : (
          <p className="ca-folio" aria-hidden="true">
            {numberOf(id)}
          </p>
        )}
        <span className="ca-sheet-shade" aria-hidden="true" />
        <span className="ca-sheet-cast" aria-hidden="true" />
      </div>
    </section>
  );

  const sections: Record<string, () => ReactNode> = {
    hero: () =>
      page(
        'hero',
        'ca-cover',
        <header className="ca-cover-label">
          <Stamp initials={initials} />
          <p className="ca-label ca-hero-tag">
            {view.text(data.invitation.tagline) || t(`types.${data.type}`)}
          </p>
          <Names view={view} t={t} />
          <Flourish className="ca-hero-ink" />
          <div className="ca-hero-date">
            <p className="ca-date-long">
              {view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            {view.text(data.place) ? <p className="ca-date-time">{view.text(data.place)}</p> : null}
          </div>
          {view.text(data.site.intro) ? (
            <p className="ca-cover-intro">{view.text(data.site.intro)}</p>
          ) : null}
          <p className="ca-scroll" aria-hidden="true">
            {t('common.scroll')}
          </p>
        </header>,
      ),

    countdown: () =>
      page(
        'countdown',
        'ca-page-countdown',
        <>
          <p className="ca-label">{titles.countdown}</p>
          <Countdown view={view} t={t} />
          <Postmark date={numericDate(view)} legend={t('gate.stamp')} />
        </>,
        titles.countdown,
      ),

    venues: () =>
      page(
        'venues',
        'ca-page-venues',
        <>
          <PageHead
            label={labelOf('venues')}
            title={titles.venues ?? ''}
            intro={view.text(data.sections.venues.note)}
          />
          <VenueList data={data} view={view} t={t} />
        </>,
      ),

    story: () =>
      page(
        'story',
        'ca-page-story',
        <>
          {/* El arco de color: un velo frío que se retira conforme avanza la historia. */}
          <span className="ca-arc" data-ca-arc="" aria-hidden="true" />
          <PageHead
            label={labelOf('story')}
            title={titles.story ?? ''}
            intro={view.text(story.intro)}
          />
          <ol className="ca-story">
            {story.milestones.map((milestone, index) => {
              const fromSlot = polaroids[index];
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
              const warmth =
                story.milestones.length > 1 ? index / (story.milestones.length - 1) : 1;
              return (
                <li key={index} className="ca-story-row">
                  <figure className="ca-polaroid">
                    <div className="ca-polaroid-photo">
                      <MediaFrame
                        media={frameMedia(media, alt || view.text(milestone.title))}
                        fallback={<Sketch index={index} warmth={warmth} />}
                        aspect="1:1"
                        lite={lite}
                      />
                    </div>
                    <figcaption>
                      {milestone.label ? <span aria-hidden="true">{milestone.label}</span> : null}
                      <span className="mk-sr">
                        {t('story.polaroid', { number: view.number(index + 1) })}
                        {media ? null : ` · ${t('story.art')}`}
                      </span>
                    </figcaption>
                  </figure>
                  <div className="ca-story-text">
                    <h3 className="ca-h3">
                      {milestone.label ? <span className="mk-sr">{milestone.label}: </span> : null}
                      {view.text(milestone.title)}
                    </h3>
                    {view.text(milestone.text) ? (
                      <p data-ca-rise="">{view.text(milestone.text)}</p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </>,
      ),

    schedule: () =>
      page(
        'schedule',
        'ca-page-schedule',
        <>
          <PageHead label={labelOf('schedule')} title={titles.schedule ?? ''} />
          <ol className="ca-schedule">
            {schedule.items.map((item, index) => {
              const venue = view.venueById(item.venueId);
              return (
                <li key={index} data-highlight={item.highlight ? '' : undefined} data-ca-rise="">
                  <time>{view.time(item.time)}</time>
                  <div>
                    <p className="ca-schedule-title">
                      {view.text(item.title)}
                      {item.highlight ? (
                        <span className="mk-sr"> · {t('schedule.highlight')}</span>
                      ) : null}
                    </p>
                    {view.text(item.detail) ? (
                      item.secret ? (
                        <details className="ca-secret">
                          <summary>{t('schedule.surprise')}</summary>
                          <p>{view.text(item.detail)}</p>
                        </details>
                      ) : (
                        <p className="ca-muted">{view.text(item.detail)}</p>
                      )
                    ) : null}
                    {venue ? <p className="ca-label">{venue.name}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </>,
      ),

    dressCode: () =>
      page(
        'dressCode',
        'ca-page-dress',
        <>
          <PageHead label={labelOf('dressCode')} title={titles.dressCode ?? ''} />
          {view.text(dressCode.code) ? (
            <p className="ca-big" data-ca-rise="">
              {view.text(dressCode.code)}
            </p>
          ) : null}
          {view.text(dressCode.detail) ? (
            <p className="ca-lede" data-ca-rise="">
              {view.text(dressCode.detail)}
            </p>
          ) : null}
          {dressCode.suggestions.length > 0 ? (
            <ul className="ca-tags" data-ca-rise="">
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
              <div key={kind} className="ca-swatches" data-kind={kind} data-ca-rise="">
                <p className="ca-label">{t(`dressCode.${kind}`)}</p>
                <ul>
                  {colors.map((color, index) => (
                    <li key={index}>
                      <span className="ca-swatch" style={{ backgroundColor: color.hex }} />
                      {view.text(color.name) || color.hex}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null,
          )}
        </>,
      ),

    lodging: () =>
      page(
        'lodging',
        'ca-page-lodging',
        <>
          <PageHead
            label={labelOf('lodging')}
            title={titles.lodging ?? ''}
            intro={view.text(lodging.intro)}
          />
          <ul className="ca-rows">
            {lodging.items.map((item, index) => (
              <li key={index} data-ca-rise="">
                <div>
                  <h3 className="ca-h3">{item.name}</h3>
                  {view.text(item.detail) ? (
                    <p className="ca-muted">{view.text(item.detail)}</p>
                  ) : null}
                  {item.code ? (
                    <p className="ca-code">
                      <span className="ca-label">{t('lodging.code')}</span> {item.code}
                    </p>
                  ) : null}
                </div>
                {item.url ? (
                  <a className="ca-link" href={item.url} target="_blank" rel="noopener noreferrer">
                    {t('lodging.book')}
                    <span className="mk-sr"> · {item.name}</span>
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </>,
      ),

    gifts: () =>
      page(
        'gifts',
        'ca-page-gifts',
        <>
          <PageHead
            label={labelOf('gifts')}
            title={titles.gifts ?? ''}
            intro={view.text(gifts.intro)}
          />
          <ul className="ca-rows">
            {gifts.items.map((gift, index) => (
              <li key={index} data-ca-rise="">
                <div>
                  <h3 className="ca-h3">{view.text(gift.title)}</h3>
                  {view.text(gift.detail) ? (
                    <p className="ca-muted">{view.text(gift.detail)}</p>
                  ) : null}
                </div>
                {gift.url ? (
                  <a className="ca-link" href={gift.url} target="_blank" rel="noopener noreferrer">
                    {t('gifts.open')}
                    <span className="mk-sr"> · {view.text(gift.title)}</span>
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </>,
      ),

    notes: () =>
      page(
        'notes',
        'ca-page-notes',
        <>
          <PageHead label={labelOf('notes')} title={titles.notes ?? ''} />
          <div className="ca-notes" data-ca-rise="">
            {notes.items.map((note, index) => (
              <details key={index}>
                <summary>{view.text(note.title)}</summary>
                <p>{view.text(note.text)}</p>
              </details>
            ))}
          </div>
        </>,
      ),

    closing: () =>
      page(
        'closing',
        'ca-page-closing',
        <>
          {view.text(closing.message) ? (
            <p className="ca-closing-text" data-ca-rise="">
              {view.text(closing.message)}
            </p>
          ) : null}
          {view.text(closing.signature) ? (
            <p className="ca-signature" data-ca-rise="">
              {view.text(closing.signature)}
            </p>
          ) : null}
          <Seal initials={initials} className="ca-closing-seal" />
        </>,
        titles.closing,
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
        <div className="ca-rings" aria-hidden="true" />
        <div className="ca-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main className="ca-notebook">{shown.map((id) => sections[id]?.())}</main>

        {links.invitation || links.album ? (
          <nav className="ca-more ca-notebook-end" aria-label={t('site.kicker')}>
            {links.invitation ? (
              <a className="ca-button" href={links.invitation}>
                {t('site.invitationLink')}
              </a>
            ) : null}
            {links.album ? (
              <a className="ca-link" href={links.album}>
                {t('site.albumLink')}
              </a>
            ) : null}
          </nav>
        ) : null}

        {pages.length > 1 ? (
          <nav className="ca-index" aria-label={t('common.indexLabel')} data-open={indexOpen}>
            <button
              type="button"
              className="ca-pill ca-index-button"
              aria-expanded={indexOpen}
              aria-controls="ca-index-list"
              onClick={() => setIndexOpen((open) => !open)}
            >
              {indexOpen ? t('common.closeIndex') : t('common.index')}
            </button>
            <ol id="ca-index-list" hidden={!indexOpen}>
              {shown.map((id) => (
                <li key={id}>
                  <a href={`#ca-${id}`} onClick={(event) => jump(event, id)}>
                    <span aria-hidden="true">
                      {id === 'hero' ? view.number(0, { minimumIntegerDigits: 2 }) : numberOf(id)}
                    </span>
                    {titles[id]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        {settled ? (
          <Curtain ref={curtainRef} variant="mask" mask={leafMask} className="ca-curtain">
            <Seal initials={initials} />
          </Curtain>
        ) : null}
      </MotionLevelProvider>
    </PieceRoot>
  );
}
