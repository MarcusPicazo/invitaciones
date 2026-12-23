'use client';

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';

import { locales } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import { createEventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, PieceProps, RsvpAnswer } from '../_contract/types';
import {
  Chars,
  pad,
  PieceRoot,
  useCountdown,
  useFinePointer,
  useMotion,
  useRsvpForm,
  type RsvpForm,
} from '../_runtime';

import { fontClassName } from './fonts';
import { arcBurst, createGiro, readPalette, type Giro } from './giro';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { runMotion, sharedJobs } from './motion';
import { lapsOf, occasionOf, occasionText, perOccasion, type OccasionText } from './occasion';
import {
  Bar,
  clockParts,
  Cursor,
  Curtain,
  dottedDate,
  FitText,
  Footer,
  joinNames,
  LanguageSwitch,
  Marquee,
  Rich,
  Rings,
  scrollToId,
  SectionHead,
  TitleChars,
  useCurtain,
  Words,
  type FooterLink,
  type MarqueeItem,
  type RingsOptions,
} from './shared';

import './theme.css';
import './invitation.css';

/**
 * Pieza 1: invitación personal de Quince Vueltas.
 *
 * Abre con un contador que sube una vuelta al sol por anillo (del 01 al 15 en
 * unos XV años, del 01 al 16 en un Sweet 16), presenta a la festejada, cuenta
 * los días y cierra con la confirmación y su pase de pista. Todo lo visible sale
 * de `data`, de `guest` o de los textos de la colección.
 */

/** Colores de los anillos sobre fondo oscuro, del centro al borde. */
const DARK_RING = ['--qv-rosa', '--qv-berm', '--qv-dur'] as const;
const CONFETTI = ['--qv-rosa', '--qv-berm', '--qv-dur', '--qv-crema', '--qv-rosa2'] as const;
const HERO_RINGS = perOccasion<RingsOptions>((count) => ({
  colors: DARK_RING,
  count,
  energy: 0.3,
  fill: 0.47,
  cy: 0.46,
}));

/** `idle`: la apertura cubre la portada. `out`: se cierra en círculo. `gone`: ya no existe. */
type Phase = 'idle' | 'out' | 'gone';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function Invitation(props: PieceProps) {
  const { data, locale, guest, rsvp, links, branding, mode, reducedMotion, lite, onLocaleChange } =
    props;
  const t = getTranslator(locale);
  const view = createEventView(data, locale);
  const occasion = occasionOf(data);
  const laps = lapsOf(occasion);
  const o = occasionText(t, occasion);
  const form = useRsvpForm(guest, rsvp);
  const fine = useFinePointer();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<Giro | null>(null);
  const burstRef = useRef<HTMLCanvasElement>(null);
  const stopBurst = useRef<(() => void) | null>(null);

  /** Movimiento completo: lienzos animados, apertura y confeti. */
  const full = !reducedMotion && !lite;
  const [introPhase, setIntroPhase] = useState<Phase>('idle');
  const phase: Phase = full ? introPhase : 'gone';
  const [fresh, setFresh] = useState(false);
  const curtain = useCurtain(full);

  const answered = form.status === 'done' && form.saved !== undefined;

  const closeIntro = useCallback(
    () => setIntroPhase((current) => (current === 'idle' ? 'out' : current)),
    [],
  );

  useEffect(() => {
    if (introPhase !== 'out') return;
    const timer = window.setTimeout(() => setIntroPhase('gone'), 1000);
    return () => window.clearTimeout(timer);
  }, [introPhase]);

  useEffect(() => () => stopBurst.current?.(), []);

  // Los anillos de la portada crecen desde el centro cuando la apertura se cierra.
  const onHeroReady = useCallback((giro: Giro | null) => {
    giro?.grow(0.2, 1.8);
    giro?.kick(7);
  }, []);

  // Recién confirmado: confeti de arcos y un impulso a los anillos.
  const celebrate = useCallback((attending: boolean) => {
    heroRef.current?.kick(8);
    const canvas = burstRef.current;
    if (!attending || !canvas) return;
    stopBurst.current?.();
    stopBurst.current = arcBurst(canvas, { colors: readPalette(canvas, CONFETTI), y: 0.5 });
  }, []);

  useMotion(
    rootRef,
    !reducedMotion,
    (tools) => {
      const cleanups: Array<() => void> = [];
      return runMotion(tools, sharedJobs(tools, { fine, lite }, cleanups), cleanups);
    },
    [data, locale, fine, lite, answered],
  );

  const name = view.names.join(' & ');
  const lastName = data.protagonists.length === 1 ? data.protagonists[0]?.lastName : undefined;
  const place = view.text(data.place);
  const tagline = view.text(data.invitation.tagline) || o('tagline');
  const message = view.text(data.invitation.message);
  const mark = o('mark');

  const parents = data.parents.map((person) => person.name);
  const godparents = data.godparents.map((person) => person.name);
  const blessingValues = {
    parents: joinNames(parents, locale),
    godparents: joinNames(godparents, locale),
  };
  const blessing =
    parents.length > 0 && godparents.length > 0
      ? t.plural('manifesto.blessing.both', parents.length)
      : parents.length > 0
        ? t.plural('manifesto.blessing.parents', parents.length)
        : godparents.length > 0
          ? t('manifesto.blessing.godparents')
          : '';

  const fullDate = view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const dress = data.sections.dressCode;
  const dressCode = view.text(dress.code);
  const dressDetail = view.text(dress.detail);
  const showDress =
    dress.enabled && Boolean(dressCode || dressDetail || dress.recommendedColors.length > 0);
  const essentialsCount = 1 + data.venues.length + (showDress ? 1 : 0);

  const marquee: MarqueeItem[] = [
    ...data.venues
      .filter((venue) => venue.time)
      .map((venue) => ({
        text: t(`venues.${venue.kind}`),
        accent: clockParts(view, venue.time ?? data.time).hour,
      })),
    ...(data.sections.schedule.enabled ? data.sections.schedule.items : [])
      .filter((item) => item.highlight)
      .map((item) => ({ text: view.text(item.title), accent: clockParts(view, item.time).hour })),
    ...(place ? [{ text: place.split(',')[0] ?? place }] : []),
    { text: dottedDate(view, ' · ', '2-digit') },
  ];
  if (marquee.length < 3) marquee.unshift({ text: view.title });

  const footerLinks: FooterLink[] = [
    ...(links.site ? [{ href: links.site, label: t('nav.site'), onClick: curtain.leave }] : []),
    ...(links.album
      ? [{ href: links.album, label: t('nav.albumLong'), onClick: curtain.leave }]
      : []),
  ];

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="invitation"
      context={props}
      defaultPalette={manifest.defaultPalette}
      defaults={{ fontPair: manifest.defaultFontPair, intro: manifest.defaultIntro }}
      className={fontClassName}
      data-intro={phase}
    >
      <Curtain curtainRef={curtain.ref} />
      {phase === 'gone' ? null : <Intro t={t} of={o('of')} laps={laps} onClose={closeIntro} />}

      <Bar
        name={name}
        mark={mark}
        onHome={(event) => {
          event.preventDefault();
          scrollToId('qv-top', !reducedMotion);
        }}
        nav={
          links.site || links.album ? (
            <nav className="qv-nv" aria-label={t('nav.pieces')}>
              {links.site ? (
                <a href={links.site} onClick={curtain.leave}>
                  {t('nav.site')}
                </a>
              ) : null}
              {links.album ? (
                <a href={links.album} onClick={curtain.leave}>
                  {t('nav.album')}
                </a>
              ) : null}
            </nav>
          ) : null
        }
        language={
          <LanguageSwitch data={data} locale={locale} t={t} onLocaleChange={onLocaleChange} />
        }
      />

      <main>
        <section className="qv-s qv-s-ink qv-hero" id="qv-top">
          <div className="qv-cv">
            <Rings
              options={HERO_RINGS[occasion]}
              live={full && phase !== 'idle'}
              onReady={onHeroReady}
              giroRef={heroRef}
            />
          </div>
          <div className="qv-hero-top">
            <p className="qv-k">{tagline}</p>
            <p className="qv-k">
              {dottedDate(view, ' · ', 'numeric')}
              {place ? (
                <>
                  <br />
                  {place}
                </>
              ) : null}
            </p>
          </div>
          <div className="qv-hero-mid">
            <div className="qv-hero-xv">
              <span className="qv-k qv-ac">{t('hero.invited')}</span>
              <i />
              <span className="qv-k">{mark}</span>
            </div>
            <h1 className="qv-d qv-hero-n qv-fit-box">
              <FitText text={name} ratio={0.99} max={290} maxLines={3} repel>
                <Chars text={name} />
              </FitText>
            </h1>
            {lastName ? <p className="qv-it qv-hero-ap">{lastName}</p> : null}
          </div>
          <div className="qv-guest">
            {guest ? (
              <div>
                <p className="qv-k qv-muted">{t('hero.for')}</p>
                <p className="qv-it qv-gn">{guest.name}</p>
              </div>
            ) : null}
            <div className="qv-guest-r">
              {guest ? (
                <span className="qv-pill">
                  <b>{view.number(guest.passes)}</b> {t.plural('hero.passes', guest.passes)}
                </span>
              ) : null}
              {full ? (
                <span className="qv-k qv-hint">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" />
                  </svg>
                  {t('hero.drag')}
                </span>
              ) : null}
            </div>
            {guest?.note ? <p className="qv-muted qv-guest-note">{guest.note}</p> : null}
          </div>
        </section>

        <section className="qv-s qv-s-crema qv-mani" data-iris="">
          <div className="qv-iris-bg" />
          <span className="qv-ghost" data-par=".5" aria-hidden="true">
            {view.number(laps)}
          </span>
          <div className="qv-wrap">
            <h2 className="qv-d qv-d-xl" data-scatter="">
              <TitleChars text={o('laps')} />
            </h2>
            {message ? (
              <p className="qv-mani-p" data-words="">
                <Words text={message} />
              </p>
            ) : null}
            <div className="qv-mani-f" data-rv="kids">
              {blessing ? (
                <p className="qv-lead">
                  <Rich template={blessing} values={blessingValues} />
                </p>
              ) : null}
              <p className="qv-it qv-sign">{t('manifesto.signature', { name })}</p>
            </div>
          </div>
        </section>

        {data.sections.countdown.enabled ? (
          <section className="qv-s qv-s-rosa qv-cd" data-iris="" aria-labelledby="qv-cd-t">
            <div className="qv-iris-bg" />
            <span className="qv-ghost" data-par=".4" aria-hidden="true">
              {mark}
            </span>
            <div className="qv-wrap">
              <SectionHead
                heading
                id="qv-cd-t"
                left={t('countdown.label')}
                right={t('countdown.sub')}
              />
              <Countdown view={view} t={t} today={o('today')} />
              <p className="qv-d qv-cd-when qv-cap" data-rv="">
                {fullDate} <span className="qv-it">· {view.time(data.time)}</span>
              </p>
            </div>
          </section>
        ) : null}

        <Marquee items={marquee} />

        <section className="qv-s qv-s-ink" id="qv-esencial" aria-labelledby="qv-es-t">
          <div className="qv-wrap">
            <SectionHead
              heading
              muted
              id="qv-es-t"
              left={t('essentials.label')}
              right={t(
                t.has(`essentials.count.${essentialsCount}`)
                  ? `essentials.count.${essentialsCount}`
                  : 'essentials.count.other',
              )}
            />
            <ol className="qv-es-l">
              <li data-rv="">
                <span className="qv-es-n">{pad(1)}</span>
                <h3>{t('essentials.date')}</h3>
                <div className="qv-es-dt">
                  <b className="qv-cap">{fullDate}</b>
                  {place ? <span className="qv-muted">{place}</span> : null}
                </div>
              </li>
              {data.venues.map((venue, index) => (
                <li key={venue.id} data-rv="">
                  <span className="qv-es-n">{pad(index + 2)}</span>
                  <h3>{t(`essentials.${venue.kind}`)}</h3>
                  <div className="qv-es-dt">
                    {venue.time ? <b>{view.time(venue.time)}</b> : null}
                    <span className="qv-muted">
                      {venue.name}
                      {venue.address ? (
                        <>
                          <br />
                          {venue.address}
                        </>
                      ) : null}
                    </span>
                    {view.text(venue.note) ? (
                      <span className="qv-muted">{view.text(venue.note)}</span>
                    ) : null}
                    {venue.mapUrl ? (
                      <a className="qv-lnk" href={venue.mapUrl} target="_blank" rel="noopener">
                        {t('common.openMap')} <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
              {showDress ? (
                <li data-rv="">
                  <span className="qv-es-n">{pad(data.venues.length + 2)}</span>
                  <h3>{t('essentials.dress')}</h3>
                  <div className="qv-es-dt">
                    {dressCode ? <b>{dressCode}</b> : null}
                    {dressDetail ? <span className="qv-muted">{dressDetail}</span> : null}
                    {dress.recommendedColors.length > 0 ? (
                      <div className="qv-sw" aria-hidden="true">
                        {dress.recommendedColors.map((color) => (
                          <i key={color.hex} style={{ background: color.hex }} />
                        ))}
                      </div>
                    ) : null}
                  </div>
                </li>
              ) : null}
            </ol>
            {links.site ? (
              <p className="qv-es-more" data-rv="">
                <a className="qv-btn" href={links.site} onClick={curtain.leave}>
                  {t('essentials.siteLink')}{' '}
                  <span className="qv-ar" aria-hidden="true">
                    →
                  </span>
                </a>
              </p>
            ) : null}
          </div>
        </section>

        {data.rsvp.enabled && rsvp ? (
          answered && form.saved ? (
            <Done
              answer={form.saved}
              guest={guest}
              view={view}
              t={t}
              o={o}
              data={data}
              fresh={fresh}
              closed={form.closed}
              siteHref={links.site}
              smooth={!reducedMotion}
              onLeave={curtain.leave}
              onCelebrate={celebrate}
              onEdit={() => {
                setFresh(false);
                form.edit();
                window.requestAnimationFrame(() => scrollToId('qv-rsvp', false));
              }}
            />
          ) : (
            <section className="qv-s qv-s-crema qv-rs" id="qv-rsvp" data-iris="">
              <div className="qv-iris-bg" />
              <div className="qv-wrap">
                <SectionHead
                  left={t('rsvp.label')}
                  right={
                    data.rsvp.deadline
                      ? t('rsvp.deadline', {
                          date: view.otherDate(data.rsvp.deadline, {
                            day: 'numeric',
                            month: 'long',
                          }),
                        })
                      : undefined
                  }
                />
                <h2 className="qv-d qv-d-l qv-rs-h" data-scatter="">
                  <TitleChars text={t('rsvp.title')} />
                </h2>
                {form.closed ? (
                  <p className="qv-lead qv-closed">{t('rsvp.closed')}</p>
                ) : (
                  <Reply
                    data={data}
                    view={view}
                    t={t}
                    form={form}
                    name={name}
                    onSend={() => setFresh(true)}
                  />
                )}
              </div>
            </section>
          )
        ) : null}
      </main>

      <Footer
        kicker={t('footer.seeYou')}
        date={dottedDate(view, '.', '2-digit')}
        links={footerLinks}
        sample={
          mode === 'demo'
            ? { badge: t('common.sample'), note: t('footer.demoInvitation') }
            : undefined
        }
        branding={branding}
      />

      {full ? <canvas ref={burstRef} className="qv-burst" aria-hidden="true" /> : null}
      <Cursor enabled={fine && full} />
    </PieceRoot>
  );
}

// ── Apertura ────────────────────────────────────────────────────────────────

const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

interface IntroProps {
  t: Translator;
  /** "de quince" o "de dieciséis". */
  of: string;
  /** Vueltas al sol que se cuentan. */
  laps: number;
  onClose: () => void;
}

/**
 * Apertura: el contador sube del 01 a la última vuelta mientras se dibujan los
 * anillos, uno por cada vuelta al sol. Se salta con un toque, Enter, Espacio o
 * Escape. Si el navegador no da un lienzo, el contador corre igual.
 *
 * El "01" y sus etiquetas se pintan desde el primer pantallazo (son lo más
 * grande de la pantalla): el contador arranca después, cuando llega JavaScript.
 */
function Intro({ t, of, laps, onClose }: IntroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    const canvas = canvasRef.current;
    const number = numberRef.current;
    if (!element || !canvas || !number) return;

    // Con JavaScript vivo, la apertura la cierra el contador y no el respaldo en CSS.
    element.dataset.run = 'true';
    const giro = createGiro(canvas, {
      palette: readPalette(canvas, DARK_RING),
      count: laps,
      interactive: false,
      energy: 0,
      vel: 0.9,
      fill: 0.45,
      lineWidth: 1.6,
      drawn: 0,
    });
    if (giro) giro.target = 0.02;

    const start = performance.now();
    let frame = 0;
    let shown = '';
    let spun = false;

    const step = (now: number) => {
      const time = (now - start) / 1000 - 0.75;
      const progress = laps * easeInOut(clamp((time - 0.1) / 3, 0, 1));
      if (giro) {
        for (let i = 0; i < laps; i++) giro.draw[i] = clamp(progress - i, 0, 1);
      }
      const label = pad(clamp(Math.ceil(progress), 1, laps));
      if (label !== shown) {
        shown = label;
        number.textContent = label;
        number.animate?.([{ transform: 'scale(1.16)' }, { transform: 'scale(1)' }], {
          duration: 300,
          easing: 'ease-out',
        });
      }
      if (time >= 2.9 && !spun) {
        spun = true;
        if (giro) {
          giro.target = 0.95;
          giro.vel = 8;
        }
      }
      if (time >= 3.05) element.dataset.peak = 'true';
      if (time >= 4.3) {
        onClose();
        return;
      }
      frame = window.requestAnimationFrame(step);
    };
    frame = window.requestAnimationFrame(step);
    const safety = window.setTimeout(onClose, 7000);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(safety);
      giro?.destroy();
    };
  }, [onClose, laps]);

  // El nombre accesible es el texto visible ("Toca para abrir"); el contador es adorno.
  return (
    <div
      ref={ref}
      className="qv-intro"
      role="button"
      tabIndex={0}
      onClick={onClose}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="qv-in-c" aria-hidden="true">
        <span className="qv-k">{t('intro.lap')}</span>
        <span ref={numberRef} className="qv-num">
          {pad(1)}
        </span>
        <span className="qv-k">{of}</span>
      </div>
      <p className="qv-k qv-in-s">{t('intro.tap')}</p>
    </div>
  );
}

// ── Cuenta regresiva ────────────────────────────────────────────────────────

const UNITS = ['hours', 'minutes', 'seconds'] as const;

/** Los días en gigante y horas, minutos y segundos debajo. Se actualiza cada segundo. */
function Countdown({ view, t, today }: { view: EventView; t: Translator; today: string }) {
  const left = useCountdown(view.startsAtMs);

  if (left?.done) {
    return (
      <p className="qv-d qv-d-l qv-cd-done">
        <TitleChars text={today} accent={false} />
      </p>
    );
  }

  // Antes de saber la hora del invitado se reserva el espacio de tres cifras.
  const days = left ? view.number(left.days, { useGrouping: false }) : '000';

  return (
    <>
      <div className="qv-cd-d qv-fit-box">
        <FitText text={days} ratio={0.8} max={420} family="label" className="qv-num">
          <span
            data-word=""
            data-pending={left ? undefined : ''}
            aria-hidden={left ? undefined : true}
          >
            {days}
          </span>
        </FitText>
        <span className="qv-k">{t.plural('countdown.days', left ? left.days : 2)}</span>
      </div>
      <div className="qv-cd-g">
        {UNITS.map((unit) => {
          const value = left ? pad(left[unit]) : '--';
          return (
            <div key={unit}>
              <span className="qv-num">
                <span key={value} className="qv-tick">
                  {value}
                </span>
              </span>
              <span className="qv-k">{t(`countdown.${unit}`)}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ── Confirmación ────────────────────────────────────────────────────────────

const CHIPS = ['vegetarian', 'vegan', 'glutenFree', 'dairyFree', 'nuts'] as const;
type Chip = (typeof CHIPS)[number];

interface Diet {
  chips: Chip[];
  other: string;
}

/**
 * La respuesta guarda las restricciones como un solo texto ("Vegano, Sin
 * gluten, mariscos"). Aquí se separa en opciones conocidas (en cualquier
 * idioma) y texto libre, para marcar las opciones y traducir el pase.
 */
function parseDiet(diet: string | undefined): Diet {
  const chips: Chip[] = [];
  const rest: string[] = [];
  const parts = (diet ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  for (const part of parts) {
    const chip = CHIPS.find((id) =>
      locales.some(
        (locale) => getTranslator(locale)(`rsvp.chips.${id}`).toLowerCase() === part.toLowerCase(),
      ),
    );
    if (chip && !chips.includes(chip)) chips.push(chip);
    else rest.push(part);
  }
  return { chips, other: rest.join(', ') };
}

function composeDiet(diet: Diet, t: Translator): string {
  return [
    ...CHIPS.filter((id) => diet.chips.includes(id)).map((id) => t(`rsvp.chips.${id}`)),
    diet.other.trim(),
  ]
    .filter(Boolean)
    .join(', ');
}

interface ReplyProps {
  data: EventData;
  view: EventView;
  t: Translator;
  form: RsvpForm;
  name: string;
  onSend: () => void;
}

/** Formulario de confirmación. Funciona sin animaciones y sin GSAP. */
function Reply({ data, view, t, form, name, onSend }: ReplyProps) {
  const ids = useId();
  const firstRef = useRef<HTMLInputElement>(null);
  const [missing, setMissing] = useState(false);
  const [bumped, setBumped] = useState(false);
  const [diet, setDiet] = useState(() => parseDiet(form.diet));

  const going = form.attending !== false;
  const sending = form.status === 'sending';

  const updateDiet = (next: Diet) => {
    setDiet(next);
    form.setDiet(composeDiet(next, t));
  };

  const choose = (value: boolean) => {
    setMissing(false);
    form.setAttending(value);
  };

  const step = (delta: number) => {
    setBumped(true);
    form.setPasses(form.passes + delta);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.attending === null) {
      setMissing(true);
      firstRef.current?.focus();
      return;
    }
    if (!form.canSubmit) return;
    onSend();
    void form.submit();
  };

  return (
    <form noValidate onSubmit={onSubmit}>
      <fieldset>
        <legend>{t('rsvp.answer')}</legend>
        <div className="qv-opt">
          <label>
            <input
              ref={firstRef}
              type="radio"
              name={`${ids}-answer`}
              checked={form.attending === true}
              onChange={() => choose(true)}
            />
            <span>{t('rsvp.yes')}</span>
          </label>
          <label>
            <input
              type="radio"
              name={`${ids}-answer`}
              checked={form.attending === false}
              onChange={() => choose(false)}
            />
            <span>{t('rsvp.no')}</span>
          </label>
        </div>
        {missing ? (
          <p className="qv-err" role="alert">
            {t('rsvp.choose')}
          </p>
        ) : null}
      </fieldset>

      {going && form.maxPasses > 1 ? (
        <div>
          <span className="qv-lb" id={`${ids}-passes`}>
            {t('rsvp.passes')}
          </span>
          <div className="qv-stp" role="group" aria-labelledby={`${ids}-passes`}>
            <button
              type="button"
              aria-label={t('rsvp.fewer')}
              disabled={form.passes <= 1}
              onClick={() => step(-1)}
            >
              −
            </button>
            <output aria-live="polite">
              <span key={form.passes} className={bumped ? 'qv-bump' : undefined}>
                {view.number(form.passes)}
              </span>
            </output>
            <button
              type="button"
              aria-label={t('rsvp.more')}
              disabled={form.passes >= form.maxPasses}
              onClick={() => step(1)}
            >
              +
            </button>
            <small>{t('rsvp.of', { count: view.number(form.maxPasses) })}</small>
          </div>
        </div>
      ) : null}

      {data.rsvp.askMessage ? (
        <div>
          <label className="qv-lb" htmlFor={`${ids}-message`}>
            {t('rsvp.message', { name })}
          </label>
          <textarea
            id={`${ids}-message`}
            maxLength={280}
            placeholder={t('rsvp.messagePlaceholder')}
            value={form.message}
            onChange={(event) => form.setMessage(event.target.value)}
          />
        </div>
      ) : null}

      {going && data.rsvp.askDiet ? (
        <fieldset>
          <legend>{t('rsvp.diet')}</legend>
          <div className="qv-chips">
            {CHIPS.map((id) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={diet.chips.includes(id)}
                  onChange={(event) =>
                    updateDiet({
                      ...diet,
                      chips: event.target.checked
                        ? [...diet.chips, id]
                        : diet.chips.filter((chip) => chip !== id),
                    })
                  }
                />
                <span>{t(`rsvp.chips.${id}`)}</span>
              </label>
            ))}
          </div>
          <label className="qv-sr" htmlFor={`${ids}-diet`}>
            {t('rsvp.dietOther')}
          </label>
          <input
            type="text"
            id={`${ids}-diet`}
            maxLength={120}
            placeholder={t('rsvp.dietOtherPlaceholder')}
            value={diet.other}
            onChange={(event) => updateDiet({ ...diet, other: event.target.value })}
          />
        </fieldset>
      ) : null}

      <div>
        <p className="qv-err" role="alert">
          {form.status === 'error' ? t('rsvp.error') : null}
        </p>
        <button className="qv-btn qv-btn-f" type="submit" disabled={sending}>
          {sending ? (
            t('rsvp.sending')
          ) : form.attending === false ? (
            t('rsvp.sendNo')
          ) : (
            <>
              {t('rsvp.send')}{' '}
              <span className="qv-ar" aria-hidden="true">
                →
              </span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

interface DoneProps {
  answer: RsvpAnswer;
  guest: GuestContext | undefined;
  view: EventView;
  t: Translator;
  /** Textos que dependen de la edad que se festeja. */
  o: OccasionText;
  data: EventData;
  /** `true` si se acaba de enviar: la sección entra con animación y confeti. */
  fresh: boolean;
  closed: boolean;
  siteHref: string | undefined;
  smooth: boolean;
  onLeave: ReturnType<typeof useCurtain>['leave'];
  onCelebrate: (attending: boolean) => void;
  onEdit: () => void;
}

/** Respuesta enviada: el pase de pista, girado y con su sello. */
function Done({
  answer,
  guest,
  view,
  t,
  o,
  data,
  fresh,
  closed,
  siteHref,
  smooth,
  onLeave,
  onCelebrate,
  onEdit,
}: DoneProps) {
  const ref = useRef<HTMLElement>(null);
  const stampId = useId();
  const yes = answer.attending;
  const name = view.names.join(' & ');
  const diet = composeDiet(parseDiet(answer.diet), t);
  const mark = o('mark');

  useEffect(() => {
    if (!fresh) return;
    onCelebrate(yes);
    // La página cambió de alto: se espera a que ScrollTrigger recalcule para
    // que no corte el desplazamiento suave.
    const timer = window.setTimeout(() => {
      const section = ref.current;
      if (section && typeof section.scrollIntoView === 'function') {
        section.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
    // Solo al aparecer: la respuesta no cambia mientras la sección está en pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      ref={ref}
      className={`qv-s ${yes ? 'qv-s-rosa' : 'qv-s-vino'} qv-done`}
      id="qv-rsvp"
      aria-live="polite"
      data-fresh={fresh ? '' : undefined}
    >
      <h2 className="qv-d qv-d-xl">{t(yes ? 'done.yesTitle' : 'done.noTitle')}</h2>
      <p className="qv-lead">
        {yes ? o.plural('ticket', answer.passes) : t('done.noText', { name })}
      </p>
      <div className="qv-tk">
        <div className="qv-stamp" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <defs>
              <path id={stampId} d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0" />
            </defs>
            <circle cx="60" cy="60" r="58" stroke="currentColor" strokeWidth="2" />
            <text>
              <textPath href={`#${stampId}`} textLength="282" lengthAdjust="spacing">
                {t(yes ? 'done.stampYes' : 'done.stampNo', { mark })}
              </textPath>
            </text>
            <text x="60" y="71" textAnchor="middle" className="qv-stamp-xv">
              {mark}
            </text>
          </svg>
        </div>
        <div className="qv-tk-a">
          <span className="qv-k">
            {t('done.pass')} · {view.title}
          </span>
          {guest ? <p className="qv-tk-n">{guest.name}</p> : null}
          {answer.message ? <q>{answer.message}</q> : null}
        </div>
        <div className="qv-tk-b">
          <div>
            <span className="qv-k">{t('done.passes')}</span>
            <b>
              {yes
                ? t('done.passesValue', {
                    used: view.number(answer.passes),
                    total: view.number(Math.max(answer.passes, guest?.passes ?? 1)),
                  })
                : t('done.notAttending')}
            </b>
          </div>
          <div>
            <span className="qv-k">{t('done.when')}</span>
            <b className="qv-cap">
              {view.date({ weekday: 'short', day: 'numeric', month: 'short' })} ·{' '}
              {view.time(data.time)}
            </b>
          </div>
          {yes && data.rsvp.askDiet ? (
            <div className="qv-tk-w">
              <span className="qv-k">{t('done.diet')}</span>
              <b>{diet || t('done.noDiet')}</b>
            </div>
          ) : null}
        </div>
      </div>
      <div className="qv-done-a">
        {siteHref ? (
          <a className="qv-btn qv-btn-f" href={siteHref} onClick={onLeave}>
            {t('done.siteLink')}{' '}
            <span className="qv-ar" aria-hidden="true">
              →
            </span>
          </a>
        ) : null}
        {closed ? null : (
          <button className="qv-btn" type="button" onClick={onEdit}>
            {t('done.edit')}
          </button>
        )}
      </div>
    </section>
  );
}
