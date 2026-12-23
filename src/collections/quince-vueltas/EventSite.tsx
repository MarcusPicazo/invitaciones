'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';

import { createEventView } from '../_contract/event-view';
import type { Person } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { PieceProps } from '../_contract/types';
import { Chars, pad, PieceRoot, splitGraphemes, useFinePointer, useMotion } from '../_runtime';

import { DressFigure, Envelope, RainEnvelope, VenueOrnament } from './art';
import { fontClassName } from './fonts';
import type { Giro } from './giro';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { runMotion, sharedJobs, siteJobs } from './motion';
import { lapsOf, occasionOf, occasionText, perOccasion } from './occasion';
import {
  Bar,
  clockParts,
  Cursor,
  Curtain,
  dottedDate,
  FitText,
  Footer,
  LanguageSwitch,
  Rings,
  scrollToId,
  SectionHead,
  TitleChars,
  useCurtain,
  Words,
  type FooterLink,
  type RingsOptions,
} from './shared';

import './theme.css';
import './site.css';

/**
 * Pieza 2: página del evento de Quince Vueltas.
 *
 * Portada con la marca gigante ("XV" o "16") y los anillos, la festejada con su vinilo, la
 * corte de honor en scroll horizontal, itinerario, lugares, vestimenta,
 * regalos, playlist y preguntas. Cada sección aparece solo si el evento la usa.
 */

const SITE_RINGS = perOccasion<RingsOptions>((count) => ({
  colors: ['--qv-dur', '--qv-berm', '--qv-crema'],
  count,
  energy: 0.42,
  fill: 0.5,
  fillH: 0.4,
  cy: 0.47,
  lineWidth: 1.4,
}));

/**
 * Ancho de la marca gigante con su fuente definitiva, en em. La portada la pinta
 * antes de que la fuente cargue; con este ancho reservado no brinca al llegar.
 * Una marca que no esté aquí se centra sola (y puede moverse un poco).
 */
const MARK_EM: Record<string, number> = { XV: 1.707, '16': 1.263 };

type Theme = 'ink' | 'crema' | 'rosa' | 'berm';

const SECTIONS = [
  ['story', 'crema', 'qv-festejada'],
  ['court', 'rosa', 'qv-corte'],
  ['schedule', 'crema', 'qv-itinerario'],
  ['venues', 'ink', 'qv-lugares'],
  ['lodging', 'ink', 'qv-hospedaje'],
  ['dress', 'crema', 'qv-vestimenta'],
  ['gifts', 'berm', 'qv-regalos'],
  ['music', 'ink', 'qv-playlist'],
  ['notes', 'crema', 'qv-dudas'],
  ['closing', 'rosa', 'qv-cierre'],
] as const satisfies ReadonlyArray<readonly [string, Theme, string]>;

type SectionKey = (typeof SECTIONS)[number][0];

/** Secciones que caben en la barra de escritorio (el menú las lista todas). */
const BAR_SECTIONS: readonly SectionKey[] = [
  'story',
  'court',
  'schedule',
  'venues',
  'dress',
  'gifts',
  'notes',
];

/** Estilo de cada nombre de la corte: relleno, cursiva en tinta o solo contorno. */
const COURT_STYLES = ['', 'i', 'o', '', 'i', '', 'o', 'i', '', 'i', 'o', '', 'i', '', 'o'] as const;

interface CourtPerson {
  name: string;
  role: string;
  wide: boolean;
}

export default function EventSite(props: PieceProps) {
  const { data, locale, links, branding, mode, reducedMotion, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const view = createEventView(data, locale);
  const occasion = occasionOf(data);
  const laps = lapsOf(occasion);
  const o = occasionText(t, occasion);
  const fine = useFinePointer();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<Giro | null>(null);
  const vinylId = useId();
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);

  /** Movimiento completo: lienzos animados y cortina. */
  const full = !reducedMotion && !lite;
  const curtain = useCurtain(full);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const onHeroReady = useCallback((giro: Giro | null) => {
    giro?.grow(0.1, 2, 0.5);
    giro?.kick(8);
  }, []);

  const kickHero = useCallback(() => heroRef.current?.kick(4), []);

  useMotion(
    rootRef,
    !reducedMotion,
    (tools) => {
      const cleanups: Array<() => void> = [];
      const jobs = [...siteJobs(tools), ...sharedJobs(tools, { fine, lite }, cleanups)];
      return runMotion(tools, jobs, cleanups);
    },
    [data, locale, fine, lite],
  );

  // ── Datos ya listos para pintar ───────────────────────────────────────────
  const sections = data.sections;
  const name = view.names.join(' & ');
  const lastName = data.protagonists.length === 1 ? (data.protagonists[0]?.lastName ?? '') : '';
  const fullName = lastName ? `${name} ${lastName}` : name;
  const place = view.text(data.place);
  const city = place.split(',')[0] ?? '';
  const mark = o('mark');
  const siteIntro = view.text(data.site.intro);

  const storyIntro = view.text(sections.story.intro);
  const dress = sections.dressCode;
  const dressCode = view.text(dress.code);
  const dressDetail = view.text(dress.detail);
  const giftsIntro = view.text(sections.gifts.intro);
  const closingMessage = sections.closing.enabled ? view.text(sections.closing.message) : '';
  const closingSignature = sections.closing.enabled ? view.text(sections.closing.signature) : '';

  const toCourt = (list: readonly Person[], fallback: string, wide: boolean): CourtPerson[] =>
    list.map((person) => ({
      name: person.name,
      role: view.text(person.role) || t(fallback),
      wide,
    }));
  const court = [
    ...toCourt(data.parents, 'court.parent', true),
    ...toCourt(data.godparents, 'court.godparent', true),
    ...toCourt(data.chambelanes, `occasion.${occasion}.escort`, false),
    ...toCourt(data.damas, `occasion.${occasion}.lady`, false),
  ];

  const shown: Record<SectionKey, boolean> = {
    story:
      sections.story.enabled &&
      Boolean(
        storyIntro || sections.story.milestones.length > 0 || view.text(sections.story.heading),
      ),
    court: court.length > 0,
    schedule: sections.schedule.enabled && sections.schedule.items.length > 0,
    venues: data.venues.length > 0,
    lodging: sections.lodging.enabled && sections.lodging.items.length > 0,
    dress:
      dress.enabled &&
      Boolean(
        dressCode ||
        dressDetail ||
        dress.suggestions.length > 0 ||
        dress.recommendedColors.length > 0 ||
        dress.avoidColors.length > 0,
      ),
    gifts: sections.gifts.enabled && Boolean(giftsIntro || sections.gifts.items.length > 0),
    music:
      sections.music.enabled &&
      Boolean(
        sections.music.playlist.length > 0 || sections.music.playlistUrl || sections.music.trackUrl,
      ),
    notes: sections.notes.enabled && sections.notes.items.length > 0,
    closing: Boolean(links.invitation || links.album || closingMessage),
  };
  const visible = SECTIONS.filter(([key]) => shown[key]);

  /**
   * Atributos de una sección: su número, su ancla y cómo se une a la anterior.
   * Con `iris`, nace de un círculo sobre el color de la sección de arriba; si
   * las dos son del mismo color, se separan con una línea.
   */
  const frame = (key: SectionKey, iris = false) => {
    const index = visible.findIndex(([candidate]) => candidate === key);
    const theme = visible[index]?.[1] ?? 'ink';
    const previous: Theme = index > 0 ? (visible[index - 1]?.[1] ?? 'ink') : 'ink';
    const same = previous === theme;
    return {
      number: pad(index + 1),
      iris: iris && !same,
      attrs: {
        id: visible[index]?.[2],
        'data-iris': iris && !same ? '' : undefined,
        'data-joined': same ? '' : undefined,
        style:
          iris && !same ? ({ '--qv-prev': `var(--qv-${previous})` } as CSSProperties) : undefined,
      },
    };
  };

  const go = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMenuOpen(false);
    scrollToId(id, !reducedMotion);
  };

  const navSections = visible.filter(([key]) => key !== 'closing');
  // En la barra, la festejada va con su nombre si es corto.
  const shortLabel = (key: SectionKey) => {
    if (key !== 'story') return t(`nav.short.${key}`);
    return splitGraphemes(name).length <= 12 ? name : o('honoreeShort');
  };
  const longLabel = (key: SectionKey) => (key === 'story' ? o('honoree') : t(`nav.long.${key}`));

  const pieceLinks: FooterLink[] = [
    ...(links.invitation
      ? [{ href: links.invitation, label: t('nav.invitation'), onClick: curtain.leave }]
      : []),
    ...(links.album
      ? [{ href: links.album, label: t('nav.albumLong'), onClick: curtain.leave }]
      : []),
  ];

  const vinylText = (() => {
    const long = [fullName, mark, t('story.rpm'), t('story.side'), city].filter(Boolean);
    const text = `${long.join(' · ')} · `;
    const short = `${[name, mark, t('story.rpm'), t('story.side')].join(' · ')} · `;
    return (text.length > 74 ? short : text).toLocaleUpperCase(locale);
  })();
  const envelopeCaption = `${mark} · ${name}`.toLocaleUpperCase(locale);

  const story = frame('story', true);
  const courtFrame = frame('court');
  const schedule = frame('schedule');
  const venues = frame('venues');
  const lodging = frame('lodging');
  const dressFrame = frame('dress', true);
  const gifts = frame('gifts', true);
  const music = frame('music');
  const notes = frame('notes');
  const closing = frame('closing', true);

  const venuesHeading = view.text(sections.venues.heading);
  const notesHeading = view.text(sections.notes.heading);
  const lodgingHeading = view.text(sections.lodging.heading);
  const lodgingIntro = view.text(sections.lodging.intro);
  const musicIntro = view.text(sections.music.intro);
  const giftsIntroShort = giftsIntro.length <= 40;

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="site"
      context={props}
      defaultPalette={manifest.defaultPalette}
      defaults={{ fontPair: manifest.defaultFontPair, intro: manifest.defaultIntro }}
      className={fontClassName}
    >
      <Curtain curtainRef={curtain.ref} />

      <Bar
        name={name}
        mark={mark}
        onHome={go('qv-top')}
        nav={
          navSections.length > 0 ? (
            <nav className="qv-nv" aria-label={t('nav.sections')}>
              {navSections
                .filter(([key]) => BAR_SECTIONS.includes(key))
                .map(([key, , id]) => (
                  <a key={key} href={`#${id}`} onClick={go(id)}>
                    {shortLabel(key)}
                  </a>
                ))}
            </nav>
          ) : null
        }
        language={
          <LanguageSwitch data={data} locale={locale} t={t} onLocaleChange={onLocaleChange} />
        }
        extra={
          navSections.length > 0 ? (
            <button
              type="button"
              className="qv-mb"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={t(menuOpen ? 'nav.closeMenu' : 'nav.openMenu')}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <i />
            </button>
          ) : null
        }
      />

      <nav
        id={menuId}
        className="qv-menu qv-s-rosa"
        aria-label={t('nav.menu')}
        data-open={menuOpen ? '' : undefined}
      >
        <ol>
          {navSections.map(([key, , id]) => (
            <li key={key}>
              <a href={`#${id}`} onClick={go(id)}>
                {longLabel(key)}
              </a>
            </li>
          ))}
        </ol>
        {pieceLinks.length > 0 ? (
          <div className="qv-menu-row">
            {pieceLinks.map((link) => (
              <a key={link.href} className="qv-lnk" href={link.href} onClick={link.onClick}>
                {link.label}
              </a>
            ))}
          </div>
        ) : null}
      </nav>

      <main>
        <section className="qv-s qv-s-ink qv-ev-hero" id="qv-top">
          <div
            className="qv-ev-xv"
            aria-hidden="true"
            style={
              MARK_EM[mark] ? ({ '--qv-mark-w': `${MARK_EM[mark]}em` } as CSSProperties) : undefined
            }
          >
            <span>{mark}</span>
          </div>
          <div className="qv-cv">
            <Rings
              options={SITE_RINGS[occasion]}
              live={full}
              onReady={onHeroReady}
              giroRef={heroRef}
            />
          </div>
          <div className="qv-ev-top">
            <p className="qv-k">
              {t('site.kicker')}
              <br />
              {o('lap')}
            </p>
            <p className="qv-k">
              {view.date({ weekday: 'long' })}
              <br />
              {view.date({ day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="qv-ev-bot">
            <h1 className="qv-d qv-ev-n qv-fit-box">
              <FitText text={name} ratio={0.99} max={250} maxLines={3} repel>
                <Chars text={name} />
              </FitText>
            </h1>
            <div className="qv-ev-sub">
              <p className="qv-it">{lastName ? `${lastName} · ${o('sub')}` : o('sub')}</p>
              {place ? (
                <p className="qv-k qv-cue">
                  <i />
                  <span>{place}</span>
                </p>
              ) : null}
            </div>
            {siteIntro ? <p className="qv-muted qv-ev-intro">{siteIntro}</p> : null}
          </div>
        </section>

        {shown.story ? (
          <section className="qv-s qv-s-crema qv-fe" {...story.attrs}>
            {story.iris ? <div className="qv-iris-bg" /> : null}
            <span className="qv-ghost" data-par=".5" aria-hidden="true">
              {view.number(laps)}
            </span>
            <div className="qv-wrap">
              <SectionHead left={`${story.number} — ${o('honoree')}`} right={t('story.side')} />
              <h2 className="qv-d qv-d-xl qv-h-xl" data-scatter="">
                <TitleChars text={view.text(sections.story.heading) || o('honoreeTitle')} />
              </h2>
              <div className="qv-fe-g" data-cols="">
                <div className="qv-vin" data-tilt="" data-clip="iris" aria-hidden="true">
                  <svg viewBox="0 0 200 200">
                    <defs>
                      <path id={vinylId} d="M100 100m-84 0a84 84 0 1 1 168 0a84 84 0 1 1 -168 0" />
                    </defs>
                    <text>
                      <textPath
                        href={`#${vinylId}`}
                        textLength="524"
                        lengthAdjust={vinylText.length > 62 ? 'spacingAndGlyphs' : 'spacing'}
                      >
                        {vinylText}
                      </textPath>
                    </text>
                  </svg>
                  <b>{splitGraphemes(name)[0]}</b>
                </div>
                <div>
                  {storyIntro ? (
                    <p className="qv-fe-p" data-words="">
                      <Words text={storyIntro} />
                    </p>
                  ) : null}
                  {sections.story.milestones.length > 0 ? (
                    <ul className="qv-facts" data-rv="kids">
                      {sections.story.milestones.map((milestone, index) => (
                        <li key={index}>
                          {milestone.label ? <span className="qv-k">{milestone.label}</span> : null}
                          <span>
                            {view.text(milestone.title)}
                            {view.text(milestone.text) ? (
                              <small className="qv-muted">{view.text(milestone.text)}</small>
                            ) : null}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {shown.court ? (
          <section
            className="qv-s qv-s-rosa qv-hz"
            {...courtFrame.attrs}
            style={{ '--qv-n': court.length } as CSSProperties}
            aria-labelledby="qv-corte-t"
          >
            <div className="qv-hz-in">
              <div className="qv-hz-h">
                <SectionHead
                  heading
                  id="qv-corte-t"
                  left={`${courtFrame.number} — ${t('court.label')}`}
                  right={
                    <>
                      {t('court.hint')} <span aria-hidden="true">→</span>
                    </>
                  }
                />
              </div>
              <ul className="qv-hz-t">
                {court.map((person, index) => (
                  <li
                    key={index}
                    className="qv-pp"
                    data-v={COURT_STYLES[index % COURT_STYLES.length] || undefined}
                  >
                    <span className="qv-k">{person.role}</span>
                    <p className="qv-pp-n">{person.name}</p>
                  </li>
                ))}
              </ul>
              <div className="qv-hz-bar" aria-hidden="true">
                <i />
              </div>
            </div>
          </section>
        ) : null}

        {shown.schedule ? (
          <section className="qv-s qv-s-crema" {...schedule.attrs}>
            <div className="qv-wrap">
              <SectionHead
                left={`${schedule.number} — ${t('schedule.label')}`}
                right={
                  <span className="qv-cap">
                    {view.date({ weekday: 'long', day: 'numeric', month: 'long' })}
                  </span>
                }
              />
              <h2 className="qv-d qv-d-l qv-h-l" data-rv="chars">
                <TitleChars text={view.text(sections.schedule.heading) || t('schedule.title')} />
              </h2>
              <div className="qv-tl">
                <span className="qv-tl-p" aria-hidden="true" />
                <ol>
                  {sections.schedule.items.map((item, index) => {
                    const clock = clockParts(view, item.time);
                    const venue = view.venueById(item.venueId);
                    const detail = view.text(item.detail);
                    return (
                      <li key={index} data-rv="" data-big={item.highlight ? '' : undefined}>
                        <span className="qv-tl-h">
                          {clock.hour}
                          {clock.period ? <small>{clock.period}</small> : null}
                        </span>
                        <h3>{view.text(item.title)}</h3>
                        {item.secret ? (
                          <Secret detail={detail} t={t} animated={!reducedMotion} />
                        ) : venue || detail ? (
                          <p className="qv-muted">
                            {venue ? `${venue.name}. ` : null}
                            {detail}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </section>
        ) : null}

        {shown.venues ? (
          <section className="qv-s qv-s-ink" {...venues.attrs}>
            <div className="qv-wrap">
              <SectionHead
                heading={!venuesHeading}
                muted
                left={`${venues.number} — ${t('venues.label')}`}
                right={view.text(sections.venues.note) || undefined}
              />
              {venuesHeading ? (
                <h2 className="qv-d qv-d-l qv-h-l" data-rv="chars">
                  <TitleChars text={venuesHeading} />
                </h2>
              ) : null}
              <div className="qv-lg-g">
                {data.venues.map((venue) => {
                  const clock = venue.time ? clockParts(view, venue.time) : undefined;
                  return (
                    <article key={venue.id} className="qv-lg" data-tilt="" data-clip="y">
                      <div className="qv-lg-top">
                        {clock ? (
                          <span className="qv-lg-hr">
                            {clock.hour}
                            <span className="qv-sr"> {clock.period}</span>
                          </span>
                        ) : null}
                        <VenueOrnament kind={venue.kind} />
                      </div>
                      <h3>{venue.name}</h3>
                      <span className="qv-k">{t(`venues.${venue.kind}`)}</span>
                      {venue.address || place ? (
                        <address>
                          {venue.address}
                          {venue.address && place ? <br /> : null}
                          {place}
                        </address>
                      ) : null}
                      {view.text(venue.note) ? <p>{view.text(venue.note)}</p> : null}
                      {venue.mapUrl ? (
                        <a className="qv-lnk" href={venue.mapUrl} target="_blank" rel="noopener">
                          {t('common.openMap')} <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}

        {shown.lodging ? (
          <section className="qv-s qv-s-ink" {...lodging.attrs}>
            <div className="qv-wrap">
              <SectionHead
                heading={!lodgingHeading}
                left={`${lodging.number} — ${t('lodging.label')}`}
              />
              {lodgingHeading ? (
                <h2 className="qv-d qv-d-l qv-h-l" data-rv="chars">
                  <TitleChars text={lodgingHeading} />
                </h2>
              ) : null}
              {lodgingIntro ? <p className="qv-lead">{lodgingIntro}</p> : null}
              <div className="qv-rg-g">
                {sections.lodging.items.map((item, index) => (
                  <div key={index} className="qv-rg-c" data-rv="">
                    <h3>{item.name}</h3>
                    {view.text(item.detail) ? <p>{view.text(item.detail)}</p> : null}
                    {item.code ? (
                      <p className="qv-k">
                        {t('lodging.code')} · {item.code}
                      </p>
                    ) : null}
                    {item.url ? (
                      <a className="qv-lnk" href={item.url} target="_blank" rel="noopener">
                        {t('lodging.book')} <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {shown.dress ? (
          <section className="qv-s qv-s-crema" {...dressFrame.attrs}>
            {dressFrame.iris ? <div className="qv-iris-bg" /> : null}
            <div className="qv-wrap">
              <SectionHead
                left={`${dressFrame.number} — ${t('dress.label')}`}
                right={dressCode || undefined}
              />
              <h2 className="qv-d qv-d-l qv-h-l" data-scatter="">
                <TitleChars text={view.text(dress.heading) || t('dress.title')} />
              </h2>
              {dressDetail ? <p className="qv-lead qv-dc-lead">{dressDetail}</p> : null}
              {dress.suggestions.length > 0 ? (
                <div className="qv-dc-g">
                  {dress.suggestions.map((suggestion, index) => {
                    // "Largo o midi: vestidos con movimiento" → título y detalle.
                    const text = view.text(suggestion);
                    const cut = text.indexOf(': ');
                    return (
                      <div key={index} className="qv-fig" data-rv="">
                        <DressFigure kind={index % 2 === 0 ? 'dress' : 'suit'} />
                        {cut > 0 ? <h3>{text.slice(0, cut)}</h3> : null}
                        <p className="qv-muted qv-cap">{cut > 0 ? text.slice(cut + 2) : text}</p>
                      </div>
                    );
                  })}
                </div>
              ) : null}
              {dress.recommendedColors.length > 0 || dress.avoidColors.length > 0 ? (
                <div className="qv-dc-l">
                  {(
                    [
                      ['yes', dress.recommendedColors],
                      ['no', dress.avoidColors],
                    ] as const
                  ).map(([kind, colors]) =>
                    colors.length > 0 ? (
                      <div key={kind} data-rv="">
                        <h3 className="qv-k">{t(`dress.${kind}`)}</h3>
                        <ul className={kind === 'no' ? 'qv-dc-no' : undefined}>
                          {colors.map((color) => (
                            <li key={color.hex}>
                              <i style={{ background: color.hex }} />
                              <span>{view.text(color.name) || color.hex.toUpperCase()}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null,
                  )}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {shown.gifts ? (
          <section className="qv-s qv-s-berm qv-rg" {...gifts.attrs}>
            {gifts.iris ? <div className="qv-iris-bg" /> : null}
            <div className="qv-wrap">
              <SectionHead
                left={`${gifts.number} — ${t('gifts.label')}`}
                right={giftsIntro && giftsIntroShort ? giftsIntro : undefined}
              />
              <h2 className="qv-d qv-d-xl" data-scatter="">
                <TitleChars
                  text={view.text(sections.gifts.heading) || t('gifts.title')}
                  accent={false}
                />
              </h2>
              {giftsIntro && !giftsIntroShort ? <p className="qv-lead">{giftsIntro}</p> : null}
              <EnvelopeRain
                t={t}
                caption={envelopeCaption}
                animated={!reducedMotion}
                lite={lite}
                onRain={kickHero}
              />
              {sections.gifts.items.length > 0 ? (
                <div className="qv-rg-g">
                  {sections.gifts.items.map((item, index) => (
                    <div key={index} className="qv-rg-c" data-rv="">
                      <h3>{view.text(item.title)}</h3>
                      {view.text(item.detail) ? <p>{view.text(item.detail)}</p> : null}
                      {item.url ? (
                        <a className="qv-lnk" href={item.url} target="_blank" rel="noopener">
                          {t('gifts.link')} <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {shown.music ? (
          <section className="qv-s qv-s-ink" {...music.attrs}>
            <div className="qv-wrap">
              <SectionHead
                muted
                left={`${music.number} — ${t('music.label')}`}
                right={t('music.side')}
              />
              <h2 className="qv-d qv-d-l qv-h-l" data-rv="chars">
                <TitleChars text={view.text(sections.music.heading) || t('music.title')} />
              </h2>
              {musicIntro ? <p className="qv-lead qv-dc-lead">{musicIntro}</p> : null}
              {sections.music.playlist.length > 0 ? (
                <ol className="qv-pl">
                  {sections.music.playlist.map((track, index) => (
                    <li key={index} data-rv="">
                      <span className="qv-pl-n">
                        {t('music.track', { number: view.number(index + 1) })}
                      </span>
                      <div>
                        <h3>{track.title}</h3>
                        {track.artist ? <p>{track.artist}</p> : null}
                      </div>
                      <span className="qv-eq" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    </li>
                  ))}
                </ol>
              ) : null}
              {sections.music.playlistUrl || sections.music.trackUrl ? (
                <div className="qv-row" data-rv="">
                  {sections.music.playlistUrl ? (
                    <a
                      className="qv-btn qv-btn-f"
                      href={sections.music.playlistUrl}
                      target="_blank"
                      rel="noopener"
                    >
                      {t('music.playlistLink')} <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                  {sections.music.trackUrl ? (
                    <a
                      className="qv-btn"
                      href={sections.music.trackUrl}
                      target="_blank"
                      rel="noopener"
                    >
                      {t('music.trackLink')} <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {shown.notes ? (
          <section className="qv-s qv-s-crema qv-fq" {...notes.attrs}>
            <div className="qv-wrap">
              <SectionHead
                heading={!notesHeading}
                left={`${notes.number} — ${t('notes.label')}`}
                right={t('notes.sub')}
              />
              {notesHeading ? (
                <h2 className="qv-d qv-d-l qv-h-l" data-rv="chars">
                  <TitleChars text={notesHeading} />
                </h2>
              ) : null}
              <div data-rv="kids">
                {sections.notes.items.map((item, index) => (
                  <details key={index}>
                    <summary>{view.text(item.title)}</summary>
                    <p>{view.text(item.text)}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {shown.closing ? (
          <section className="qv-s qv-s-rosa qv-cta" {...closing.attrs}>
            {closing.iris ? <div className="qv-iris-bg" /> : null}
            <div className="qv-wrap">
              {links.invitation ? <p className="qv-k">{t('cta.kicker')}</p> : null}
              <h2 className="qv-d qv-d-xl" data-scatter="">
                <TitleChars
                  text={t(links.invitation ? 'cta.title' : 'closing.title')}
                  accent={false}
                />
              </h2>
              {closingMessage ? <p className="qv-lead">{closingMessage}</p> : null}
              {closingMessage && closingSignature ? (
                <p className="qv-it qv-cta-sign">{closingSignature}</p>
              ) : null}
              {links.invitation || links.album ? (
                <div className="qv-cta-row" data-rv="kids">
                  {links.invitation ? (
                    <a className="qv-btn qv-btn-f" href={links.invitation} onClick={curtain.leave}>
                      {t('cta.invitation')}{' '}
                      <span className="qv-ar" aria-hidden="true">
                        →
                      </span>
                    </a>
                  ) : null}
                  {links.album ? (
                    <a className="qv-btn" href={links.album} onClick={curtain.leave}>
                      {t('nav.albumLong')}
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </main>

      <Footer
        kicker={`${fullName} · ${mark}`}
        date={dottedDate(view, '.', '2-digit')}
        links={[
          ...pieceLinks,
          { href: '#qv-top', label: t('common.backToTop'), onClick: go('qv-top') },
        ]}
        sample={
          mode === 'demo' ? { badge: t('common.sample'), note: t('footer.demoSite') } : undefined
        }
        branding={branding}
      />

      <Cursor enabled={fine && full} />
    </PieceRoot>
  );
}

/** Sacudida del botón de la sorpresa (la de la demo original, sin GSAP). */
const NUDGE: Keyframe[] = [
  { transform: 'translateX(-10px)' },
  { transform: 'translateX(5px)', offset: 0.35 },
  { transform: 'translateX(-3px)', offset: 0.6 },
  { transform: 'translateX(1px)', offset: 0.8 },
  { transform: 'none' },
];

interface SecretProps {
  detail: string;
  t: Translator;
  /** Con movimiento reducido el botón no se sacude. */
  animated: boolean;
}

/**
 * Sorpresa del itinerario: el detalle queda guardado hasta que el invitado lo
 * pide con el botón.
 */
function Secret({ detail, t, animated }: SecretProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <>
      <p className="qv-muted" id={id} aria-live="polite">
        {open && detail ? detail : t('schedule.secret')}
      </p>
      {detail ? (
        <button
          type="button"
          className="qv-peek"
          aria-expanded={open}
          aria-controls={id}
          onClick={(event) => {
            setOpen((value) => !value);
            if (animated && typeof event.currentTarget.animate === 'function') {
              event.currentTarget.animate(NUDGE, {
                duration: 700,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              });
            }
          }}
        >
          {t(open ? 'schedule.hide' : 'schedule.reveal')}
        </button>
      ) : null}
    </>
  );
}

interface Drop {
  x: number;
  y: number;
  r: number;
  dx: number;
  dr: number;
  s: number;
  t: number;
  d: number;
}

interface EnvelopeRainProps {
  t: Translator;
  caption: string;
  /** Con movimiento reducido el sobre se abre, pero no llueve. */
  animated: boolean;
  lite: boolean;
  onRain: () => void;
}

/** El sobre de los regalos. Al tocarlo se abre y llueven sobres por toda la pantalla. */
function EnvelopeRain({ t, caption, animated, lite, onRain }: EnvelopeRainProps) {
  const [open, setOpen] = useState(false);
  const [drops, setDrops] = useState<Drop[]>([]);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const rain = () => {
    setOpen(true);
    if (!animated || drops.length > 0) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const count = lite ? 12 : Math.min(34, Math.round(width / 26) + 10);
    setDrops(
      Array.from({ length: count }, () => ({
        x: Math.random() * (width - 60),
        y: -90 - Math.random() * height * 0.6,
        r: (Math.random() - 0.5) * 120,
        dx: (Math.random() - 0.5) * 160,
        dr: (Math.random() - 0.5) * 540,
        s: 0.6 + Math.random() * 1.1,
        t: 2 + Math.random() * 1.8,
        d: Math.random() * 0.9,
      })),
    );
    onRain();
    timer.current = window.setTimeout(() => {
      setDrops([]);
      setOpen(false);
    }, 4900);
  };

  return (
    <>
      <button
        type="button"
        className="qv-env"
        aria-label={t('gifts.rain')}
        data-open={open ? '' : undefined}
        onClick={rain}
      >
        <Envelope thanks={t('gifts.thanks')} caption={caption} />
      </button>
      <p className="qv-k qv-env-k" aria-hidden="true">
        {t('gifts.tap')}
      </p>
      {drops.length > 0 ? (
        <div className="qv-rain" aria-hidden="true">
          {drops.map((drop, index) => (
            <span
              key={index}
              style={
                {
                  '--qv-x': `${drop.x.toFixed(1)}px`,
                  '--qv-y': `${drop.y.toFixed(1)}px`,
                  '--qv-r': `${drop.r.toFixed(1)}deg`,
                  '--qv-dx': `${drop.dx.toFixed(1)}px`,
                  '--qv-dr': `${drop.dr.toFixed(1)}deg`,
                  '--qv-s': drop.s.toFixed(2),
                  '--qv-t': `${drop.t.toFixed(2)}s`,
                  '--qv-d': `${drop.d.toFixed(2)}s`,
                } as CSSProperties
              }
            >
              <RainEnvelope tone={index} />
            </span>
          ))}
        </div>
      ) : null}
    </>
  );
}
