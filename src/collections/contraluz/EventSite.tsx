'use client';

import { useEffect, useRef } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot, useFinePointer, useMotion } from '../_runtime';

import { DressArt, Ridges, Stars, StoryArt, VenueArt } from './art';
import { fontClassName } from './fonts';
import { createLens, type Lens, type LensState } from './lens';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { setupPointer, setupReveals, setupScatter } from './motion';
import {
  Arrow,
  Bar,
  Curtain,
  Foot,
  Heading,
  Menu,
  Names,
  cssVars,
  dateDots,
  fitScale,
  markLabel,
  motionAllowed,
  placeParts,
  useEntry,
  useMenu,
  type PieceLink,
} from './shared';

import './theme.css';
import './site.css';

/** Duración de la entrada de la portada (ms). Igual que `ctz-in-clock` en `site.css`. */
const ENTRY_MS = 2900;

const random = (min: number, max: number) => min + (max - min) * Math.random();

/** "Vestido largo o midi. Tacón ancho…" → título y detalle. */
function splitSuggestion(text: string): [string, string] {
  const cut = text.indexOf('. ');
  return cut === -1 ? [text.replace(/\.$/, ''), ''] : [text.slice(0, cut), text.slice(cut + 2)];
}

/**
 * Pieza 2: página del evento de Contraluz.
 *
 * Portada con lago, cerros y estrellas; el sol baja con el scroll. Después, la
 * historia, el itinerario en horizontal, los lugares, la vestimenta, el
 * hospedaje, los regalos y las preguntas. Cada sección es opcional.
 */
export default function EventSite(props: PieceProps) {
  const { data, locale, links, branding, mode, reducedMotion, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const view = createEventView(data, locale);
  const finePointer = useFinePointer();
  const menu = useMenu('ctz-menu');

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const dayBarRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<Lens | null>(null);
  const lensState = useRef<LensState>({ drop: 0, grow: 1 });

  const entryDone = useEntry(rootRef, 'ctz-in-clock', !reducedMotion, ENTRY_MS);

  // ── El sol sobre los nombres ──────────────────────────────────────────────
  useEffect(() => {
    const stage = stageRef.current;
    const layer = layerRef.current;
    if (!entryDone || reducedMotion || !stage || !layer) return;
    const lens = createLens(stage, layer, lensState.current, {
      fx: 0.5,
      fy: 0.33,
      follow: 0.22,
      drift: lite ? 0 : 0.025,
      radius: (width, height) => Math.max(96, Math.min(width * 0.3, height * 0.24, 280)),
    });
    lensRef.current = lens;
    return () => {
      lensRef.current = null;
      lens.destroy();
    };
  }, [entryDone, reducedMotion, lite]);

  /** Avance del itinerario (0–1): mueve la barra y su punto. */
  const setDayProgress = (progress: number) => {
    const value = Math.max(0, Math.min(1, progress));
    dayBarRef.current?.style.setProperty('--ctz-day-p', value.toFixed(4));
  };

  // ── Movimiento con el scroll y el puntero (GSAP, después del primer pintado) ─
  const motionOn = motionAllowed(reducedMotion);
  useMotion(
    rootRef,
    motionOn,
    (tools) => {
      const { gsap, ScrollTrigger, root } = tools;
      const controller = new AbortController();
      const undo: Array<() => void> = [() => controller.abort()];

      // Atardecer: la portada se queda fija mientras el sol baja tras los cerros,
      // salen las estrellas y el nombre se deshace.
      const sunset = root.querySelector<HTMLElement>('.ctz-sunset');
      const hero = root.querySelector<HTMLElement>('.ctz-hero');
      if (sunset && hero) {
        sunset.dataset.pin = '';
        undo.push(() => delete sunset.dataset.pin);
        const far = Math.min(window.innerWidth * 0.3, 260);
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: sunset, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        });
        timeline
          .to(
            lensState.current,
            { drop: 0.56, duration: 1, onUpdate: () => lensRef.current?.wake() },
            0,
          )
          .to('.ctz-stars', { opacity: 1, duration: 0.6 }, 0.4)
          .to('.ctz-r1', { yPercent: -10, duration: 1 }, 0)
          .to('.ctz-r2', { yPercent: -5, duration: 1 }, 0)
          .to('.ctz-r3', { yPercent: 6, duration: 1 }, 0)
          .to('.ctz-hero-top, .ctz-hero-bot', { opacity: 0, duration: 0.3 }, 0.55);
        const chars = hero.querySelectorAll('.ctz-lens-a .ctz-c');
        if (lite || chars.length > 60) {
          timeline.to('.ctz-lens-a .ctz-nm', { opacity: 0, duration: 0.4 }, 0.62);
        } else {
          timeline.to(
            chars,
            {
              x: () => random(-far, far),
              y: () => random(-320, -80),
              rotation: () => random(-90, 90),
              opacity: 0,
              duration: 0.4,
              ease: 'power2.in',
              stagger: { each: 0.012, from: 'random' },
            },
            0.62,
          );
        }

        // Con ratón, los cerros se mueven un poco: los de adelante, más.
        if (finePointer && !lite) {
          const layers = [
            ['.ctz-r1', 10],
            ['.ctz-r2', 20],
            ['.ctz-r3', 34],
          ] as const;
          const movers = layers.map(
            ([selector, amount]) =>
              [gsap.quickTo(selector, 'x', { duration: 1.2, ease: 'expo.out' }), amount] as const,
          );
          hero.addEventListener(
            'pointermove',
            (event) => {
              const offset = event.clientX / window.innerWidth - 0.5;
              for (const [move, amount] of movers) move(-offset * amount);
            },
            { passive: true, signal: controller.signal },
          );
        }
      }

      // Historia: la línea se llena y el sol de cada momento sube.
      const line = root.querySelector('.ctz-tl-line i');
      if (line) {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: '.ctz-tl', start: 'top 70%', end: 'bottom 70%', scrub: 0.4 },
          },
        );
      }
      for (const sun of root.querySelectorAll('.ctz-ph-sun')) {
        gsap.from(sun, {
          y: 34,
          ease: 'none',
          scrollTrigger: { trigger: sun, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
        });
      }

      // Itinerario: si cabe en la pantalla se queda fijo y el scroll lo pasa
      // en horizontal. Si no cabe, se desliza con el dedo.
      const pin = root.querySelector<HTMLElement>('.ctz-day-pin');
      const day = root.querySelector<HTMLElement>('.ctz-day');
      const track = root.querySelector<HTMLElement>('.ctz-day-track');
      if (pin && day && track) {
        let distance = 0;
        const measure = () => {
          delete pin.dataset.pin;
          distance = Math.max(0, track.scrollWidth - window.innerWidth);
          const fits = day.scrollHeight <= window.innerHeight + 4;
          if (fits && distance > 0) {
            pin.dataset.pin = '';
            pin.style.setProperty('--ctz-day-dist', `${distance}px`);
          } else {
            distance = 0;
          }
        };
        measure();
        ScrollTrigger.addEventListener('refreshInit', measure);
        undo.push(() => {
          ScrollTrigger.removeEventListener('refreshInit', measure);
          delete pin.dataset.pin;
          pin.style.removeProperty('--ctz-day-dist');
        });
        gsap.to(track, {
          x: () => -distance,
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (distance > 0) setDayProgress(self.progress);
            },
          },
        });
        gsap.from('.ctz-slot', {
          yPercent: 30,
          opacity: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.07,
          scrollTrigger: { trigger: day, start: 'top 55%' },
        });
      }

      setupReveals(tools, lite);
      if (finePointer && !lite) undo.push(setupPointer(tools, cursorRef.current));
      return () => undo.forEach((run) => run());
    },
    [data, lite, finePointer],
  );

  // Lo que depende del texto se rehace al cambiar de idioma.
  useMotion(
    rootRef,
    motionOn,
    (tools) => {
      setupScatter(tools, lite);
      tools.ScrollTrigger.refresh();
    },
    [data, locale, lite],
  );

  // ── Datos listos para pintar ──────────────────────────────────────────────
  const and = t('common.and');
  const names = view.names.length > 0 ? view.names : [view.title];
  const fit = fitScale(names, 6, 12);
  const dots = dateDots(view, t);
  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const intro = view.text(data.site.intro);
  const place = placeParts(view.text(data.place)).join(' · ');

  const { story, schedule, dressCode, lodging, gifts, notes, closing } = data.sections;
  const hasStory = story.enabled && story.milestones.length > 0;
  const hasSchedule = schedule.enabled && schedule.items.length > 0;
  const hasVenues = data.venues.length > 0;
  const hasCivil = data.venues.some((venue) => venue.kind === 'civil');
  const dressName = view.text(dressCode.code);
  const dressHeading = view.text(dressCode.heading);
  const dressDetail = view.text(dressCode.detail);
  const suggestions = dressCode.suggestions.map((item) => view.text(item)).filter(Boolean);
  const hasDress =
    dressCode.enabled &&
    Boolean(
      dressName ||
      dressDetail ||
      suggestions.length > 0 ||
      dressCode.recommendedColors.length > 0 ||
      dressCode.avoidColors.length > 0,
    );
  const hasLodging = lodging.enabled && lodging.items.length > 0;
  const hasGifts = gifts.enabled && (gifts.items.length > 0 || Boolean(view.text(gifts.intro)));
  const hasNotes = notes.enabled && notes.items.length > 0;

  const sections = [
    hasStory ? { id: 'ctz-story', label: t('menu.story') } : null,
    hasSchedule ? { id: 'ctz-schedule', label: t('menu.schedule') } : null,
    hasVenues ? { id: 'ctz-venues', label: t('menu.venues') } : null,
    hasDress ? { id: 'ctz-dress', label: t('menu.dressCode') } : null,
    hasLodging ? { id: 'ctz-stay', label: t('menu.lodging') } : null,
    hasGifts ? { id: 'ctz-gifts', label: t('menu.gifts') } : null,
    hasNotes ? { id: 'ctz-faq', label: t('menu.notes') } : null,
  ].filter((section) => section !== null);

  const others: Array<Required<PieceLink>> = [];
  if (links.invitation) others.push({ href: links.invitation, label: t('pieces.invitation') });
  if (links.album) others.push({ href: links.album, label: t('pieces.album') });
  const pieces: PieceLink[] = [
    ...others.slice(0, links.invitation ? 1 : 0),
    { label: t('pieces.site') },
    ...others.slice(links.invitation ? 1 : 0),
  ];
  const hasMenu = sections.length > 0 || others.length > 0;

  const cta =
    others.length > 0 ? (
      <p className="ctz-cta" data-reveal="">
        {links.invitation ? (
          <a className="ctz-btn ctz-solid" href={links.invitation} data-magnetic="" data-curtain="">
            <span>{t('site.invitationLink')}</span>
            <Arrow />
          </a>
        ) : null}
        {links.album ? (
          <a className="ctz-btn" href={links.album} data-magnetic="" data-curtain="">
            <span>{t('site.albumLink')}</span>
            <Arrow />
          </a>
        ) : null}
      </p>
    ) : null;

  const closingText = closing.enabled ? view.text(closing.message) || t('site.closing') : undefined;
  const signature = closing.enabled ? view.text(closing.signature) : '';

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="site"
      context={props}
      defaultPalette={manifest.defaultPalette}
      defaults={{ fontPair: manifest.defaultFontPair, intro: manifest.defaultIntro }}
      className={fontClassName}
      data-intro={entryDone ? 'done' : 'play'}
    >
      <Curtain rootRef={rootRef} enabled={!reducedMotion} entering={!entryDone} />
      <Bar
        data={data}
        locale={locale}
        t={t}
        label={markLabel(names, and)}
        onLocaleChange={onLocaleChange}
        menu={hasMenu ? menu : undefined}
        reducedMotion={reducedMotion}
      />
      {hasMenu ? (
        <Menu menu={menu} t={t} pieces={pieces} sections={sections} reducedMotion={reducedMotion} />
      ) : null}

      <main inert={menu.open}>
        <div className="ctz-sunset">
          <section className="ctz-hero ctz-stage" ref={stageRef}>
            <Stars />
            <div className="ctz-lens-a">
              <Names as="h1" names={names} and={and} fit={fit} />
            </div>
            <div className="ctz-lens-b" ref={layerRef} aria-hidden="true">
              <Names as="div" names={names} and={and} fit={fit} />
            </div>
            <Ridges />
            <div className="ctz-lake" aria-hidden="true" />
            <div className="ctz-hero-top ctz-mono">
              <span style={cssVars({ '--i': 0 })}>{tagline}</span>
              <span style={cssVars({ '--i': 1 })}>{dots}</span>
            </div>
            <div className="ctz-hero-bot">
              {intro ? (
                <p className="ctz-hero-lede" style={cssVars({ '--i': 2 })}>
                  {intro}
                </p>
              ) : null}
              {place ? (
                <p className="ctz-mono" style={cssVars({ '--i': 3 })}>
                  {place}
                </p>
              ) : null}
            </div>
          </section>
        </div>

        {hasStory ? (
          <section className="ctz-sec ctz-story" id="ctz-story">
            <div className="ctz-wrap">
              <p className="ctz-mono ctz-kicker">{t('story.kicker')}</p>
              <Heading text={view.text(story.heading) || t('story.title')} />
              {view.text(story.intro) ? (
                <p className="ctz-lede" data-reveal="">
                  {view.text(story.intro)}
                </p>
              ) : null}
              <div className="ctz-tl">
                <div className="ctz-tl-line" aria-hidden="true">
                  <i />
                </div>
                <ol>
                  {story.milestones.map((milestone, index) => {
                    const label = milestone.label ?? '';
                    const text = view.text(milestone.text);
                    return (
                      <li className="ctz-tl-i" key={index}>
                        <div className="ctz-tl-a">
                          {label ? (
                            <p
                              className="ctz-tl-y"
                              data-depth=".12"
                              style={cssVars({ '--ctz-fit': fitScale([label], 4, 4) })}
                            >
                              {label}
                            </p>
                          ) : null}
                          <div className="ctz-tl-art" data-clip="">
                            {milestone.photo ? (
                              // Las piezas no dependen del optimizador de imágenes de Next:
                              // la foto ya llega redimensionada.
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={milestone.photo.src}
                                width={milestone.photo.width}
                                height={milestone.photo.height}
                                alt={view.text(milestone.photo.alt)}
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <StoryArt step={index} total={story.milestones.length} />
                            )}
                          </div>
                        </div>
                        <div className="ctz-tl-b" data-reveal="">
                          <h3 className="ctz-h3">{view.text(milestone.title)}</h3>
                          {text ? <p>{text}</p> : null}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </section>
        ) : null}

        {hasSchedule ? (
          <div className="ctz-day-pin">
            <section className="ctz-sec ctz-day ctz-solbg" id="ctz-schedule">
              <div className="ctz-wrap">
                <p className="ctz-mono ctz-kicker">
                  {view.date({ weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
                <Heading
                  scatter={false}
                  text={view.text(schedule.heading) || t('schedule.title')}
                />
              </div>
              <div
                className="ctz-day-view"
                tabIndex={0}
                role="region"
                aria-label={t('schedule.region')}
                onScroll={(event) => {
                  const viewport = event.currentTarget;
                  const max = viewport.scrollWidth - viewport.clientWidth;
                  if (max > 0) setDayProgress(viewport.scrollLeft / max);
                }}
              >
                <ol className="ctz-day-track">
                  {schedule.items.map((item, index) => {
                    // "5:00 p.m." → la hora en grande y el periodo en pequeño.
                    const [clock, period] = view.time(item.time).split(/\s+/, 2);
                    const detail = view.text(item.detail);
                    return (
                      <li
                        className="ctz-slot"
                        key={index}
                        data-highlight={item.highlight ? '' : undefined}
                      >
                        <p className="ctz-slot-t">
                          {clock}
                          {period ? <small>{period}</small> : null}
                        </p>
                        <h3>{view.text(item.title)}</h3>
                        {detail && item.secret ? (
                          <details>
                            <summary>{t('schedule.secret')}</summary>
                            <p>{detail}</p>
                          </details>
                        ) : detail ? (
                          <p>{detail}</p>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </div>
              <div className="ctz-wrap">
                <div className="ctz-day-bar" ref={dayBarRef} aria-hidden="true">
                  <i />
                  <b />
                </div>
                <p className="ctz-mono ctz-day-hint">{t('schedule.hint')}</p>
              </div>
            </section>
          </div>
        ) : null}

        {hasVenues ? (
          <section className="ctz-sec ctz-venues" id="ctz-venues">
            <div className="ctz-wrap">
              <p className="ctz-mono ctz-kicker">{t('venues.kicker')}</p>
              <Heading
                text={
                  view.text(data.sections.venues.heading) ||
                  t.plural('venues.title', data.venues.length)
                }
              />
              <div className="ctz-v-grid">
                {data.venues.map((venue) => {
                  const kind = venue.kind === 'religious' && !hasCivil ? 'ceremony' : venue.kind;
                  const note = view.text(venue.note);
                  return (
                    <article className="ctz-venue" key={venue.id}>
                      <div className="ctz-v-art" data-clip="" data-tilt="">
                        <VenueArt kind={venue.kind} label={t(`venues.art.${venue.kind}`)} />
                      </div>
                      <p className="ctz-mono">
                        {venue.time
                          ? `${t(`venues.${kind}`)} · ${view.time(venue.time)}`
                          : t(`venues.${kind}`)}
                      </p>
                      <h3 className="ctz-h3">{venue.name}</h3>
                      {venue.address ? (
                        <address>{venue.address}</address>
                      ) : note ? (
                        <p className="ctz-v-about">{note}</p>
                      ) : null}
                      {venue.mapUrl ? (
                        <a
                          className="ctz-btn"
                          href={venue.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-magnetic=""
                        >
                          <span>{t('common.openMap')}</span>
                          <Arrow />
                        </a>
                      ) : null}
                    </article>
                  );
                })}
              </div>
              {view.text(data.sections.venues.note) ? (
                <p className="ctz-v-note" data-reveal="">
                  {view.text(data.sections.venues.note)}
                </p>
              ) : null}
            </div>
          </section>
        ) : null}

        {hasDress ? (
          <section className="ctz-sec ctz-dress ctz-light" id="ctz-dress" data-iris="">
            <div className="ctz-wrap">
              <p className="ctz-mono ctz-kicker">{t('dressCode.kicker')}</p>
              <Heading text={dressHeading || dressName || t('dressCode.title')} />
              <div className="ctz-d-grid">
                {(['dress', 'suit'] as const).map((figure, index) => {
                  const [title, detail] = splitSuggestion(suggestions[index] ?? '');
                  return (
                    <figure className="ctz-d-fig" data-clip="" key={figure}>
                      <DressArt
                        kind={figure}
                        label={t(figure === 'dress' ? 'dressCode.artDress' : 'dressCode.artSuit')}
                      />
                      {title ? (
                        <figcaption>
                          <b>{title}</b>
                          {detail ? <span>{detail}</span> : null}
                        </figcaption>
                      ) : null}
                    </figure>
                  );
                })}
                <div className="ctz-d-txt">
                  {dressHeading && dressName ? <h3 className="ctz-h3">{dressName}</h3> : null}
                  {dressDetail ? (
                    <p className="ctz-lede" data-reveal="">
                      {dressDetail}
                    </p>
                  ) : null}
                  {suggestions.length > 2 ? (
                    <ul className="ctz-d-more" data-reveal="">
                      {suggestions.slice(2).map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  ) : null}
                  {(['recommended', 'avoid'] as const).map((group) => {
                    const colors =
                      group === 'recommended' ? dressCode.recommendedColors : dressCode.avoidColors;
                    return colors.length > 0 ? (
                      <div key={group}>
                        <p className="ctz-mono ctz-d-h">{t(`dressCode.${group}`)}</p>
                        <ul className="ctz-dots" data-reveal="">
                          {colors.map((color, index) => (
                            <li key={index} style={cssVars({ '--c': color.hex })}>
                              <span className={view.text(color.name) ? undefined : 'ctz-sr'}>
                                {view.text(color.name) || color.hex}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {hasLodging ? (
          <section className="ctz-sec ctz-stay ctz-light" id="ctz-stay">
            <div className="ctz-wrap">
              <p className="ctz-mono ctz-kicker">{t('lodging.kicker')}</p>
              <Heading text={view.text(lodging.heading) || t('lodging.title')} />
              {view.text(lodging.intro) ? (
                <p className="ctz-lede" data-reveal="">
                  {view.text(lodging.intro)}
                </p>
              ) : null}
              <ul className="ctz-hotels">
                {lodging.items.map((hotel, index) => {
                  const detail = view.text(hotel.detail);
                  return (
                    <li key={index} data-clip="">
                      <div>
                        <h3 className="ctz-h3">{hotel.name}</h3>
                        {detail ? <p>{detail}</p> : null}
                      </div>
                      {hotel.code ? (
                        <p className="ctz-mono">{t('lodging.code', { code: hotel.code })}</p>
                      ) : null}
                      {hotel.url ? (
                        <a
                          className="ctz-maplink ctz-mono"
                          href={hotel.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t('lodging.openLabel', { name: hotel.name })}
                        >
                          <span>{t('lodging.open')}</span>
                          <Arrow />
                        </a>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ) : null}

        {hasGifts ? (
          <section className="ctz-sec ctz-gifts" id="ctz-gifts">
            <div className="ctz-wrap">
              <p className="ctz-mono ctz-kicker">{t('gifts.kicker')}</p>
              <Heading text={view.text(gifts.heading) || t('gifts.title')} />
              {view.text(gifts.intro) ? (
                <p className="ctz-lede" data-reveal="">
                  {view.text(gifts.intro)}
                </p>
              ) : null}
              {gifts.items.length > 0 ? (
                <ul className="ctz-g-grid">
                  {gifts.items.map((gift, index) => {
                    const detail = view.text(gift.detail);
                    const content = (
                      <>
                        <span className="ctz-mono">{t(`gifts.${gift.kind}`)}</span>
                        <span className="ctz-gift-t">{view.text(gift.title)}</span>
                        {detail ? <span className="ctz-mono">{detail}</span> : null}
                      </>
                    );
                    return (
                      <li key={index} data-reveal={Math.min(index, 4) * 0.08}>
                        {gift.url ? (
                          <a
                            className="ctz-gift"
                            href={gift.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-tilt=""
                          >
                            {content}
                            <Arrow />
                          </a>
                        ) : (
                          <div className="ctz-gift ctz-flat">{content}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          </section>
        ) : null}

        {hasNotes ? (
          <section className="ctz-sec ctz-faq" id="ctz-faq">
            <div className="ctz-wrap ctz-faq-grid">
              <div>
                <p className="ctz-mono ctz-kicker">{t('notes.kicker')}</p>
                <Heading text={view.text(notes.heading) || t('notes.title')} />
              </div>
              <div className="ctz-faq-list">
                {notes.items.map((note, index) => (
                  <details key={index} data-reveal="">
                    <summary>
                      <span>{view.text(note.title)}</span>
                      <i aria-hidden="true" />
                    </summary>
                    <p className="ctz-faq-a">{view.text(note.text)}</p>
                  </details>
                ))}
                {cta}
              </div>
            </div>
          </section>
        ) : cta ? (
          <section className="ctz-sec ctz-links">
            <div className="ctz-wrap">{cta}</div>
          </section>
        ) : null}
      </main>

      <div inert={menu.open}>
        <Foot
          t={t}
          big={closingText}
          pieces={others}
          note={mode === 'demo' ? t('common.sample') : undefined}
          sign={`${signature || names.join(` ${and} `)} · ${dots}`}
          branding={branding}
        />
      </div>

      {finePointer && !reducedMotion && !lite ? (
        <div className="ctz-cur" ref={cursorRef} aria-hidden="true" />
      ) : null}
    </PieceRoot>
  );
}
