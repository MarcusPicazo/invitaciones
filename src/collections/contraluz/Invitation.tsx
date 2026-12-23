'use client';

import { useCallback, useEffect, useRef } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot, loadGsap, pad, useCountdown, useFinePointer, useMotion } from '../_runtime';

import { fontClassName } from './fonts';
import { createLens, type Lens, type LensState } from './lens';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { setupPointer, setupReveals, setupScatter, setupWords } from './motion';
import { Rsvp } from './Rsvp';
import {
  Arrow,
  Bar,
  Curtain,
  Foot,
  Heading,
  Letters,
  Menu,
  Names,
  cssVars,
  dateDots,
  fitScale,
  markLabel,
  placeParts,
  motionAllowed,
  skipEntry,
  useEntry,
  useMenu,
  type PieceLink,
} from './shared';

import './theme.css';
import './invitation.css';

/** Duración de la apertura (ms). Igual que `ctz-in-clock` en `invitation.css`. */
const INTRO_MS = 6750;
/** Instante (ms) justo antes de que el sol inunde la pantalla: ahí cae el salto. */
const INTRO_SKIP_MS = 3140;

const LAKE = [0, 1, 2, 3, 4, 5];
const COUNT_UNITS = ['days', 'hours', 'minutes', 'seconds'] as const;

/**
 * Pieza 1: invitación personal de Contraluz.
 *
 * Abre con un amanecer (solo CSS), deja el sol como "lente" sobre los nombres y
 * sigue con la carta al invitado, la cuenta regresiva, lo esencial y la
 * confirmación. Todo lo visible sale de `data`, de `guest` o de los textos de
 * la colección (`t`).
 */
export default function Invitation(props: PieceProps) {
  const { data, locale, guest, rsvp, links, branding, mode, reducedMotion, lite, onLocaleChange } =
    props;
  const t = getTranslator(locale);
  const view = createEventView(data, locale);
  const finePointer = useFinePointer();
  const menu = useMenu('ctz-menu');
  const count = useCountdown(view.startsAtMs);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const introButtonRef = useRef<HTMLButtonElement>(null);
  const lensRef = useRef<Lens | null>(null);
  const lensState = useRef<LensState>({ drop: 0, grow: 1 });

  // ── Apertura ──────────────────────────────────────────────────────────────
  const introDone = useEntry(rootRef, 'ctz-in-clock', !reducedMotion, INTRO_MS);

  const skipIntro = useCallback(() => {
    const root = rootRef.current;
    if (root) skipEntry(root, 'ctz-in-', INTRO_SKIP_MS);
  }, []);

  useEffect(() => {
    if (introDone) return;
    introButtonRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === 'Escape') skipIntro();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [introDone, skipIntro]);

  // ── El sol sobre los nombres ──────────────────────────────────────────────
  useEffect(() => {
    const stage = stageRef.current;
    const layer = layerRef.current;
    if (!introDone || reducedMotion || !stage || !layer) return;
    const lens = createLens(stage, layer, lensState.current, {
      fx: 0.5,
      fy: 0.46,
      follow: 0.28,
      drift: lite ? 0 : 0.03,
      radius: (width, height) => Math.max(110, Math.min(width * 0.36, height * 0.3, 300)),
    });
    lensRef.current = lens;
    return () => {
      lensRef.current = null;
      lens.destroy();
    };
  }, [introDone, reducedMotion, lite]);

  // ── Movimiento con el scroll y el puntero (GSAP, después del primer pintado) ─
  const motionOn = motionAllowed(reducedMotion);
  const hasRsvp = Boolean(data.rsvp.enabled && rsvp);
  useMotion(
    rootRef,
    motionOn,
    (tools) => {
      const { gsap, root } = tools;
      const hero = root.querySelector('.ctz-hero');
      if (hero) {
        const scrollTrigger = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to(lensState.current, {
          drop: 0.62,
          grow: 0.8,
          ease: 'none',
          scrollTrigger,
          onUpdate: () => lensRef.current?.wake(),
        });
        if (!lite) gsap.to('.ctz-hero .ctz-nm', { yPercent: -18, ease: 'none', scrollTrigger });
      }
      setupReveals(tools, lite);
      if (finePointer && !lite) return setupPointer(tools, cursorRef.current);
    },
    [data, lite, finePointer, hasRsvp],
  );

  // Lo que depende del texto se rehace al cambiar de idioma.
  useMotion(
    rootRef,
    motionOn,
    (tools) => {
      setupScatter(tools, lite);
      setupWords(tools);
      tools.ScrollTrigger.refresh();
    },
    [data, locale, lite, guest?.name],
  );

  const refreshScroll = useCallback(() => {
    if (!motionOn) return;
    void loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh());
  }, [motionOn]);

  // ── Datos listos para pintar ──────────────────────────────────────────────
  const and = t('common.and');
  const names = view.names.length > 0 ? view.names : [view.title];
  const label = markLabel(names, and);
  const dots = dateDots(view, t);
  const passes = guest?.passes ?? 1;
  const guestName = guest?.name ?? t('invitation.guestFallback');
  const place = view.text(data.place);
  const town = placeParts(place)[0] ?? '';
  const longDate = view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message =
    view.text(data.invitation.message) || t.plural('invitation.messageFallback', passes);

  const hour = Number(data.time.slice(0, 2)) % 12 || 12;
  const countTo = t.plural(town ? 'countdown.untilPlace' : 'countdown.until', hour, {
    time: view.time(data.time),
    date: longDate,
    place: town,
  });
  const countValues = count
    ? [view.number(count.days), pad(count.hours), pad(count.minutes), pad(count.seconds)]
    : undefined;

  const hasCivil = data.venues.some((venue) => venue.kind === 'civil');
  const venuesHaveTime = data.venues.some((venue) => venue.time);
  const dress = data.sections.dressCode;
  const dressCode = dress.enabled ? view.text(dress.code) : '';
  const dressDetail = dress.enabled ? view.text(dress.detail) : '';

  const others: Array<Required<PieceLink>> = [];
  if (links.site) others.push({ href: links.site, label: t('pieces.site') });
  if (links.album) others.push({ href: links.album, label: t('pieces.album') });
  const pieces: PieceLink[] = [{ label: t('pieces.invitation') }, ...others];

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="invitation"
      context={props}
      defaultPalette={manifest.defaultPalette}
      defaults={{ fontPair: manifest.defaultFontPair, intro: manifest.defaultIntro }}
      className={fontClassName}
      data-intro={introDone ? 'done' : 'play'}
    >
      <Curtain rootRef={rootRef} enabled={!reducedMotion} entering={false} />
      <Bar
        data={data}
        locale={locale}
        t={t}
        label={label}
        onLocaleChange={onLocaleChange}
        menu={others.length > 0 ? menu : undefined}
        reducedMotion={reducedMotion}
      />
      {others.length > 0 ? (
        <Menu menu={menu} t={t} pieces={pieces} reducedMotion={reducedMotion} />
      ) : null}

      <main inert={menu.open}>
        {introDone ? null : (
          <>
            {/* Tocar en cualquier parte salta la apertura; el botón la hace accesible. */}
            <div className="ctz-intro" onClick={skipIntro}>
              <p className="ctz-mono ctz-intro-top">
                {names.join(` ${and} `)} · {dots}
              </p>
              <div className="ctz-intro-sky" aria-hidden="true">
                <div className="ctz-intro-sun" />
              </div>
              <div className="ctz-intro-line" aria-hidden="true" />
              <div className="ctz-intro-lake" aria-hidden="true">
                {LAKE.map((bar) => (
                  <i key={bar} style={cssVars({ '--i': bar })} />
                ))}
              </div>
              <div className="ctz-intro-txt">
                <p className="ctz-mono">{t('intro.for')}</p>
                <p
                  className="ctz-intro-name"
                  style={cssVars({
                    '--ctz-fit': fitScale([guest?.name ?? t('intro.you')], 12, 20),
                  })}
                >
                  <Letters indexed text={guest?.name ?? t('intro.you')} />
                </p>
                <button type="button" className="ctz-btn ctz-intro-btn" ref={introButtonRef}>
                  <span>{t('intro.open')}</span>
                </button>
              </div>
            </div>
            <div className="ctz-flood" aria-hidden="true" />
          </>
        )}

        <section className="ctz-hero ctz-stage" ref={stageRef}>
          <div className="ctz-lens-a">
            <Names as="h1" names={names} and={and} fit={fitScale(names, 6, 12)} />
          </div>
          <div className="ctz-lens-b" ref={layerRef} aria-hidden="true">
            <Names as="div" names={names} and={and} fit={fitScale(names, 6, 12)} />
          </div>
          <div className="ctz-hero-top">
            <p className="ctz-mono" style={cssVars({ '--i': 0 })}>
              {t('invitation.personal')}
            </p>
            <p className="ctz-hero-hi" style={cssVars({ '--i': 1 })}>
              {guest ? t('invitation.greeting', { name: guest.name }) : t('invitation.dear')}
            </p>
          </div>
          <div className="ctz-hero-bot ctz-mono">
            <p style={cssVars({ '--i': 2 })}>{town ? `${longDate} · ${town}` : longDate}</p>
            <p style={cssVars({ '--i': 3 })}>{tagline}</p>
          </div>
        </section>

        <section className="ctz-sec ctz-letter">
          <div className="ctz-wrap">
            <p className="ctz-letter-t" data-words="">
              <Letters by="word" text={message} />
            </p>
            <h2
              className="ctz-guest-big"
              data-scatter=""
              style={cssVars({ '--ctz-fit': fitScale([guestName], 10, 24) })}
            >
              <Letters text={guestName} />
            </h2>
            {guest ? (
              <p className="ctz-mono ctz-pass-line" data-reveal="">
                {t.plural('invitation.seats', guest.passes)}
              </p>
            ) : null}
            {guest?.note ? (
              <div className="ctz-guest-note" data-reveal="">
                <p className="ctz-mono">{t('invitation.note')}</p>
                <p>{guest.note}</p>
              </div>
            ) : null}
          </div>
        </section>

        {data.sections.countdown.enabled ? (
          <section className="ctz-sec ctz-count ctz-solbg" data-iris="">
            <div className="ctz-wrap">
              <p className="ctz-mono ctz-kicker">
                {count?.done ? t('countdown.done') : t('countdown.kicker')}
              </p>
              <div className="ctz-cd" role="timer" aria-label={t('countdown.label')}>
                {COUNT_UNITS.map((unit, index) => (
                  <div key={unit}>
                    <b key={countValues?.[index] ?? 'none'}>{countValues?.[index] ?? '—'}</b>
                    <span className="ctz-mono">{t(`countdown.${unit}`)}</span>
                  </div>
                ))}
              </div>
              <p className="ctz-count-to" data-reveal="">
                {countTo}
              </p>
            </div>
          </section>
        ) : null}

        <section className="ctz-sec ctz-ess ctz-light" data-iris="">
          <div className="ctz-wrap">
            <p className="ctz-mono ctz-kicker">{t('invitation.essentialsKicker')}</p>
            <Heading text={t('invitation.essentialsTitle')} />
            <dl className="ctz-rows">
              <div className="ctz-row" data-clip="">
                <dt className="ctz-mono">{t('invitation.date')}</dt>
                <dd>
                  <span className="ctz-row-v ctz-cap">{longDate}</span>
                  {place || !venuesHaveTime ? (
                    <span className="ctz-row-s">
                      {[venuesHaveTime ? '' : view.time(data.time), place]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  ) : null}
                </dd>
              </div>
              {data.venues.map((venue) => {
                const kind = venue.kind === 'religious' && !hasCivil ? 'ceremony' : venue.kind;
                const detail = view.text(venue.note) || venue.address;
                return (
                  <div className="ctz-row" data-clip="" key={venue.id}>
                    <dt className="ctz-mono">
                      {venue.time
                        ? `${t(`venues.${kind}`)} · ${view.time(venue.time)}`
                        : t(`venues.${kind}`)}
                    </dt>
                    <dd>
                      <span className="ctz-row-v">{venue.name}</span>
                      {detail ? <span className="ctz-row-s">{detail}</span> : null}
                      {venue.mapUrl ? (
                        <a
                          className="ctz-maplink ctz-mono"
                          href={venue.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>{t('common.openMap')}</span>
                          <Arrow />
                        </a>
                      ) : null}
                    </dd>
                  </div>
                );
              })}
              {dressCode || dressDetail ? (
                <div className="ctz-row" data-clip="">
                  <dt className="ctz-mono">{t('invitation.dressCode')}</dt>
                  <dd>
                    {dressCode ? <span className="ctz-row-v">{dressCode}</span> : null}
                    {dressDetail ? <span className="ctz-row-s">{dressDetail}</span> : null}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </section>

        {data.rsvp.enabled && rsvp ? (
          <Rsvp
            data={data}
            view={view}
            t={t}
            guest={guest}
            rsvp={rsvp}
            mode={mode}
            siteHref={links.site}
            onResize={refreshScroll}
          />
        ) : null}

        {others.length > 0 ? (
          <section className="ctz-sec ctz-next">
            <div className="ctz-wrap">
              <p className="ctz-mono ctz-kicker">{t('invitation.nextKicker')}</p>
              {links.site ? (
                <a className="ctz-biglink" href={links.site} data-clip="" data-curtain="">
                  <span>{t('invitation.siteLink')}</span>
                  <Arrow />
                </a>
              ) : null}
              {links.album ? (
                <a className="ctz-biglink" href={links.album} data-clip="" data-curtain="">
                  <span>{t('invitation.albumLink')}</span>
                  <Arrow />
                </a>
              ) : null}
            </div>
          </section>
        ) : null}
      </main>

      <div inert={menu.open}>
        <Foot
          t={t}
          big={t.plural('invitation.closing', passes)}
          pieces={others}
          note={mode === 'demo' ? t('common.sample') : undefined}
          sign={`${names.join(` ${and} `)} · ${dots}`}
          branding={branding}
        />
      </div>

      {finePointer && !reducedMotion && !lite ? (
        <div className="ctz-cur" ref={cursorRef} aria-hidden="true" />
      ) : null}
    </PieceRoot>
  );
}
