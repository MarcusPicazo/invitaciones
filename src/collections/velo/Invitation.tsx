'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { ease, progressIn } from '../_runtime/motion-kit/easings';
import { Intro, type IntroHandle } from '../_runtime/motion-kit/Intro';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';
import { Pinned } from '../_runtime/motion-kit/Pinned';
import { SoundProvider, SoundToggle, useSound } from '../_runtime/motion-kit/Sound';

import { Monogram, PlaceArt, Stroke } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator, greetingName } from './messages';
import { Rsvp } from './Rsvp';
import { BigDate, Cut, Dial, Paper, Scrub, Veil, type Tone } from './scenes';
import {
  ChapterHead,
  Footer,
  initialsOf,
  LanguageButton,
  Lines,
  MotionSwitch,
  Names,
  numericDate,
  useVeloMotion,
  Words,
} from './shared';

import './theme.css';
import './invitation.css';

/** Posturas del velo en cada capítulo de la invitación. */
const VEIL = {
  cover: { x: 88, y: 42, rotate: 82, opacity: 0.9 },
  letter: { x: 50, y: 9, scale: 1.1, rotate: -4, opacity: 0.85 },
  day: { x: 50, y: 56, scale: 1.5, rotate: -24, opacity: 0.3 },
  place: { x: 6, y: 50, scale: 0.9, rotate: 96, opacity: 0 },
  rsvp: { x: 14, y: 30, scale: 1.2, rotate: 74, opacity: 0.8 },
  more: { x: 50, y: 14, scale: 1.3, rotate: 6, opacity: 0.4 },
} as const;

/** Con más texto que esto, la carta no se fija: se lee de corrido. */
const LETTER_PIN_MAX = 240;
/** Con más sedes que estas, el lugar no se fija. */
const PLACE_PIN_MAX = 4;

/**
 * Pieza 1: invitación personal de Velo.
 *
 * Llega cubierta por un velo de seda con el nombre del invitado. Al entrar (con
 * o sin sonido) el velo se levanta en dos capas y descubre los nombres, que
 * ganan peso letra por letra. Después cada capítulo es una escena (ver
 * `GUION.md`): los nombres se abren y crece la fecha, la carta se entinta, el
 * día en hojas de calendario, el lugar a sangre y la confirmación bajo la seda.
 * Entre capítulos, el brochazo (`Cut`); detrás de todo, el velo que viaja.
 */
export default function Invitation(props: PieceProps) {
  const motion = motionFromProps(props);
  return (
    <MotionLevelProvider value={motion}>
      <SoundProvider music={props.data.appearance.music}>
        <InvitationBody {...props} />
      </SoundProvider>
    </MotionLevelProvider>
  );
}

function InvitationBody(props: PieceProps) {
  const { data, locale, guest, rsvp, links, branding, mode, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const { level } = motionFromProps(props);
  const view = createEventView(data, locale);
  const sound = useSound();
  const rootRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<IntroHandle>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  // En el Estudio no hay llegada: la pieza se ve de inmediato y el velo se
  // levanta solo cada vez que se monta ("Ver apertura otra vez").
  const preview = mode === 'preview';
  const [lifted, setLifted] = useState(preview);
  const [runs, setRuns] = useState(0);
  const initials = initialsOf(view);

  useVeloMotion(rootRef, level, [locale, lifted]);

  const writeVeil = (progress: number) => {
    const veil = veilRef.current;
    if (!veil) return;
    // Dos capas: la seda de enfrente se va primero y la gasa la sigue.
    veil.style.setProperty('--vl-v1', ease.quint(progressIn(progress, 0.03, 0.8)).toFixed(4));
    veil.style.setProperty('--vl-v2', ease.quint(progressIn(progress, 0.24, 1)).toFixed(4));
  };

  const replay = () => {
    writeVeil(0);
    if (introRef.current?.replay()) {
      // El velo cubre la pantalla: debajo, la pieza vuelve a su portada.
      window.scrollTo(0, 0);
      sound.playCue('whoosh');
      setRuns((count) => count + 1);
    }
  };

  useEffect(() => {
    if (preview) introRef.current?.replay();
  }, [preview]);

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);
  const longDate = view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const place = view.text(data.place);

  // Qué capítulos hay y cómo termina cada uno: su color y si acaba en una escena
  // fijada (ahí el brochazo siguiente la pinta mientras sigue quieta).
  const hasLetter = Boolean(message || guest || data.parents.length > 0);
  const hasDay = data.sections.countdown.enabled;
  const hasPlace = data.venues.length > 0;
  const hasRsvp = Boolean(data.rsvp.enabled && rsvp);
  const pinnedPlace = data.venues.length <= PLACE_PIN_MAX;
  const ends: { tone: Tone; pinned: boolean }[] = [{ tone: 'bg', pinned: true }];
  const last = () => ends[ends.length - 1] ?? { tone: 'bg' as const, pinned: false };
  const beforeLetter = last();
  if (hasLetter) ends.push({ tone: 'soft', pinned: false });
  const beforeDay = last();
  if (hasDay) ends.push({ tone: 'ink', pinned: false });
  const beforePlace = last();
  if (hasPlace) ends.push({ tone: 'paint', pinned: pinnedPlace });
  const beforeRsvp = last();
  if (hasRsvp) ends.push({ tone: 'bg', pinned: false });
  const beforeMore = last();

  // El lugar: un tramo para que la ventana se abra, uno por sede y el descanso
  // en que el brochazo siguiente lo cubre.
  const stops = Math.min(data.venues.length, PLACE_PIN_MAX);
  const placeLength = 0.7 + stops * 0.9 + 0.9;
  const placeMarks = Array.from(
    { length: Math.max(0, stops - 1) },
    (_, index) => (0.7 + (index + 1) * 0.9) / placeLength,
  );

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="invitation"
      context={props}
      defaultPalette={manifest.defaultPalette}
      defaultFontPair={manifest.defaultFontPair}
      defaultIntro={manifest.defaultIntro}
      className={fontClassName}
      data-veil={lifted ? 'lifted' : 'down'}
    >
      <Paper />
      <Veil states={VEIL} />
      <Intro
        ref={introRef}
        className="vl-intro"
        sound
        duration={4.8}
        defaultOpen={!preview}
        labels={{
          label: kit('intro.label'),
          withSound: kit('intro.withSound'),
          withoutSound: kit('intro.withoutSound'),
          enter: kit('intro.enter'),
          skip: kit('intro.skip'),
        }}
        gate={
          <>
            <Monogram initials={initials} />
            <p className="vl-label">{guest ? t('gate.for') : tagline}</p>
            <p className="vl-gate-guest">{guest ? guest.name : view.title}</p>
            <p className="vl-gate-from">
              {guest ? `${view.title} · ` : null}
              {numericDate(view)}
            </p>
            <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
          </>
        }
        onEnter={(withSound) => {
          sound.setEnabled(withSound);
          if (withSound) sound.playCue('whoosh');
          setLifted(true);
          setRuns((count) => count + 1);
        }}
        onProgress={writeVeil}
      >
        <div ref={veilRef} className="vl-veil">
          <span className="vl-veil-back" />
          <span className="vl-veil-shade" />
          <span className="vl-veil-shade" />
          <span className="vl-veil-front" />
        </div>
      </Intro>

      <div className="vl-top">
        <MotionSwitch locale={locale} />
        <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
      </div>
      <SoundToggle
        className="vl-float"
        labels={{ label: kit('sound.label'), mute: kit('sound.mute'), unmute: kit('sound.unmute') }}
      />

      <main>
        <Pinned as="header" className="vl-hero" length={2.2} chapter="cover">
          <div className="vl-hero-top">
            <p className="vl-label vl-hero-tag">{tagline}</p>
            <div className="vl-names-box">
              <Names key={runs} view={view} t={t} run={lifted} />
            </div>
            <div className="vl-hero-date">
              <p className="vl-date-num">{numericDate(view)}</p>
              <p className="vl-date-long">
                {longDate}
                {' · '}
                {view.time(data.time)}
              </p>
              {place ? <p className="vl-muted">{place}</p> : null}
            </div>
            <p className="vl-scroll" aria-hidden="true">
              {t('common.scroll')}
            </p>
          </div>
          <div className="vl-hero-big" aria-hidden="true">
            <BigDate view={view} />
            <p className="vl-hero-big-line">
              {view.date({ weekday: 'long' })}
              <span>{view.time(data.time)}</span>
            </p>
          </div>
        </Pinned>

        {hasLetter ? (
          <>
            <Cut from={beforeLetter.tone} to="soft" hold={beforeLetter.pinned} order={1}>
              <Lines
                as="h2"
                className="vl-greeting"
                text={
                  guest
                    ? t('invitation.greeting', { name: greetingName(guest.name, locale) })
                    : view.title
                }
              />
            </Cut>
            <section className="vl-letter vl-t-soft" data-chapter="letter">
              {message || guest ? (
                <Pinned
                  as="div"
                  className="vl-letter-scene"
                  length={1.5}
                  level={message.length > LETTER_PIN_MAX ? 'minimo' : undefined}
                >
                  {message ? <Words className="vl-message" text={message} /> : null}
                  {guest ? (
                    <p className="vl-seats">
                      <Stroke />
                      <span>{t.plural('invitation.invite', guest.passes)}</span>
                    </p>
                  ) : null}
                </Pinned>
              ) : null}
              {guest?.note ? (
                <p className="vl-note" data-vl-rise="">
                  <span className="vl-label">{t('invitation.note')}</span>
                  {guest.note}
                </p>
              ) : null}
              {data.parents.length > 0 ? (
                <div className="vl-parents" data-vl-rise="">
                  <p className="vl-parents-title">{t('invitation.parents')}</p>
                  <ul>
                    {data.parents.map((person, index) => (
                      <li key={index}>
                        {person.name}
                        {view.text(person.role) ? <small>{view.text(person.role)}</small> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          </>
        ) : null}

        {data.sections.countdown.enabled ? (
          <>
            <Cut
              from={beforeDay.tone}
              to="ink"
              hold={beforeDay.pinned}
              align="center"
              look="giant"
              order={2}
            >
              <ChapterHead title={t('invitation.when')} />
            </Cut>
            <Scrub
              as="section"
              className="vl-day vl-t-ink vl-o2"
              data-chapter="day"
              aria-label={t('countdown.title')}
            >
              <p className="vl-day-run">
                <span>{longDate}</span>
              </p>
              <Dial view={view} t={t} />
              <p className="vl-day-foot">{t('countdown.title')}</p>
            </Scrub>
          </>
        ) : null}

        {data.venues.length > 0 ? (
          <>
            <Cut
              from={beforePlace.tone}
              to="paint"
              hold={beforePlace.pinned}
              align="right"
              order={3}
            >
              <ChapterHead title={view.text(data.sections.venues.heading) || t('venues.title')} />
            </Cut>
            <Pinned
              className="vl-place vl-t-paint"
              chapter="place"
              length={placeLength}
              marks={placeMarks}
              label={view.text(data.sections.venues.heading) || t('venues.title')}
              level={pinnedPlace ? undefined : 'minimo'}
            >
              <div
                className="vl-place-art"
                aria-hidden="true"
                style={{ '--open': Number((placeLength / 0.7).toFixed(3)) } as CSSProperties}
              >
                {data.venues.slice(0, PLACE_PIN_MAX).map((venue, index) => (
                  <div key={venue.id} className="vl-place-view">
                    <div className="vl-place-layer" data-depth="bg">
                      <PlaceArt variant={index} layer="bg" />
                    </div>
                    <div className="vl-place-layer" data-depth="subject">
                      <PlaceArt variant={index} layer="subject" />
                    </div>
                    <div className="vl-place-layer" data-depth="fg">
                      <PlaceArt variant={index} layer="fg" />
                    </div>
                  </div>
                ))}
              </div>
              <ol className="vl-place-list">
                {data.venues.map((venue) => (
                  <li key={venue.id}>
                    <p className="vl-place-kind">{t(`venues.${venue.kind}`)}</p>
                    {venue.time ? <p className="vl-place-time">{view.time(venue.time)}</p> : null}
                    <h3 className="vl-h3">{venue.name}</h3>
                    {venue.address ? <p className="vl-muted">{venue.address}</p> : null}
                    {view.text(venue.note) ? (
                      <p className="vl-venue-note">{view.text(venue.note)}</p>
                    ) : null}
                    {venue.mapUrl ? (
                      <a
                        className="vl-link"
                        href={venue.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t('venues.map')}
                        <span className="mk-sr"> · {venue.name}</span>
                      </a>
                    ) : null}
                  </li>
                ))}
              </ol>
            </Pinned>
          </>
        ) : null}

        {data.rsvp.enabled && rsvp ? (
          <>
            <Cut from={beforeRsvp.tone} to="bg" hold={beforeRsvp.pinned} align="center" order={4}>
              <ChapterHead title={t('rsvp.title')} />
            </Cut>
            <Rsvp data={data} view={view} t={t} guest={guest} rsvp={rsvp} initials={initials} />
          </>
        ) : null}

        <Cut from={beforeMore.tone} to="ink" hold={beforeMore.pinned} align="center" order={5}>
          {links.site ? <ChapterHead title={t('invitation.siteTitle')} /> : null}
        </Cut>
        <div className="vl-end vl-t-ink" data-chapter="more">
          {links.site ? (
            <section className="vl-more" aria-label={t('invitation.siteTitle')}>
              <a className="vl-button" href={links.site}>
                {t('invitation.siteLink')}
              </a>
            </section>
          ) : null}
          <Footer branding={branding}>
            <Monogram initials={initials} />
            {level === 'minimo' ? null : (
              <button type="button" className="vl-link" onClick={replay}>
                {t('invitation.replay')}
              </button>
            )}
          </Footer>
        </div>
      </main>
    </PieceRoot>
  );
}
