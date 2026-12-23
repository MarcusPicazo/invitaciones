'use client';

import { useEffect, useRef, useState } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { Intro, type IntroHandle } from '../_runtime/motion-kit/Intro';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import {
  MotionLevelProvider,
  motionFromProps,
  useMotionLevel,
} from '../_runtime/motion-kit/MotionLevel';
import { SoundProvider, SoundToggle, useSound } from '../_runtime/motion-kit/Sound';
import { requestTiltPermission } from '../_runtime/motion-kit/Tilt';

import { Beams } from './art';
import { fontClassName } from './fonts';
import { archPath, openingStage, roman, sealPath, VIEW, voussoirPath, wallPath } from './geometry';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { loadMorph, morphOutline } from './morph';
import { Rsvp } from './Rsvp';
import {
  Countdown,
  dateLine,
  Footer,
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  Relief,
  Section,
  SectionHead,
  useKitMotion,
  usePiedraMotion,
  VenueList,
} from './shared';

import './theme.css';
import './invitation.css';

const HOLE = archPath();
const SEAL = sealPath();
const WALL = wallPath(HOLE);
const VOUSSOIRS = voussoirPath();
/** Segundos de la apertura en `cine`. */
const OPENING_SECONDS = 5.6;

/**
 * Pieza 1: invitación personal de Piedra.
 *
 * Llega como un muro de cantera con el monograma en bajorrelieve y el nombre
 * del invitado. Al entrar (con o sin sonido) todo queda en penumbra: el sello
 * del monograma se vuelve un arco (MorphSVG), la luz entra por él como una
 * rendija que se abre y recorta los nombres, y la cámara cruza el vano hasta la
 * invitación. Debajo: el saludo, el día (I), la confirmación (II) y lo demás (III).
 */
export default function Invitation(props: PieceProps) {
  // En el Estudio no hay llegada: la pieza despierta de inmediato.
  const motion = useKitMotion(motionFromProps(props), props.mode === 'preview' ? 0 : 9000);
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
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const sound = useSound();
  const rootRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<IntroHandle>(null);
  const openRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<SVGPathElement>(null);
  const stopMorph = useRef<(() => void) | undefined>(undefined);
  /** Al repetir la apertura no hay llegada que tapar: la penumbra entra sobre la pieza. */
  const replaying = useRef(false);
  const preview = mode === 'preview';
  // Detrás de la llegada nada se mueve: la pieza despierta al entrar.
  const [entered, setEntered] = useState(preview);
  const [lit, setLit] = useState(false);
  const [runs, setRuns] = useState(0);
  const initials = initialsOf(view);

  usePiedraMotion(rootRef, entered ? level : 'minimo', [locale]);

  const writeStage = (progress: number) => {
    const stage = openingStage(progress);
    const style = openRef.current?.style;
    if (style) {
      style.setProperty('--pd-night', String(stage.night));
      style.setProperty('--pd-seal', String(stage.seal));
      style.setProperty('--pd-outline', String(stage.outline));
      style.setProperty('--pd-slit', String(stage.slit));
      style.setProperty('--pd-light', String(stage.light));
      style.setProperty('--pd-names', String(stage.names));
      style.setProperty('--pd-beam', String(stage.beam));
      style.setProperty('--pd-push', String(stage.push));
      style.setProperty('--pd-wall', String(stage.wall));
    }
    rootRef.current?.style.setProperty(
      '--pd-back',
      String(replaying.current ? stage.night : stage.backdrop),
    );
  };

  // MorphSVG se pide cuando la pieza despierta (el primer gesto sobre la llegada):
  // al entrar ya está. Con movimiento reducido no despierta y no se pide nunca.
  useEffect(() => {
    if (level !== 'minimo' && !preview) void loadMorph();
  }, [level, preview]);

  const startOpening = () => {
    writeStage(0);
    stopMorph.current?.();
    // El sello redondo del monograma se estira hasta ser el arco.
    const pace = level === 'suave' ? 0.65 : 1;
    stopMorph.current = morphOutline(outlineRef.current, SEAL, HOLE, 1.25 * pace, 0.7 * pace);
    setLit(true);
    setRuns((count) => count + 1);
  };

  const replay = () => {
    replaying.current = true;
    if (introRef.current?.replay()) {
      window.scrollTo(0, 0);
      sound.playCue('whoosh');
      startOpening();
    }
  };

  // En el Estudio la apertura corre sola cada vez que se monta la pieza.
  const autoplayed = useRef(false);
  useEffect(() => {
    if (!preview || level === 'minimo' || autoplayed.current) return;
    autoplayed.current = true;
    replaying.current = true;
    if (introRef.current?.replay()) {
      // Avisa a React fuera del efecto: la luz recorre los nombres al cruzar el arco.
      window.setTimeout(startOpening, 0);
    }
    // Solo al montar en el Estudio.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, level]);

  useEffect(() => () => stopMorph.current?.(), []);

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);
  const place = view.text(data.place);
  const hasDay = data.sections.countdown.enabled || data.venues.length > 0;
  const hasRsvp = Boolean(data.rsvp.enabled && rsvp);
  // Numerales romanos de las secciones que sí aparecen: I · II · III.
  const order = [hasDay && 'day', hasRsvp && 'rsvp', links.site && 'more'].filter(Boolean);
  const numeral = (id: string) => roman(order.indexOf(id) + 1);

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
    >
      <Intro
        ref={introRef}
        className="pd-intro"
        sound
        duration={OPENING_SECONDS}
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
            <Relief initials={initials} label={t('common.moveLight')} />
            <p className="pd-label">{guest ? t('gate.for') : tagline}</p>
            <p className="pd-gate-guest">{guest ? guest.name : view.title}</p>
            <p className="pd-gate-from">
              {guest ? `${view.title} · ` : null}
              {view.date({ day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
          </>
        }
        onEnter={(withSound) => {
          sound.setEnabled(withSound);
          setEntered(true);
          if (level === 'minimo') return;
          // El toque de "Entrar" es el gesto que iOS pide para el giroscopio.
          if (level === 'cine') void requestTiltPermission();
          if (withSound) sound.playCue('whoosh');
          replaying.current = false;
          startOpening();
        }}
        onProgress={writeStage}
        onDone={() => {
          stopMorph.current?.();
          stopMorph.current = undefined;
        }}
      >
        <div ref={openRef} className="pd-open">
          <span className="pd-open-night" />
          <div className="pd-open-camera">
            <div className="pd-open-door">
              <span className="pd-open-light" />
              <div className="pd-open-names" aria-hidden="true">
                <Names view={view} t={t} as="p" />
              </div>
            </div>
            <svg
              className="pd-open-wall"
              viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
              focusable="false"
            >
              <path className="pd-open-stone" fillRule="evenodd" d={WALL} />
              <path className="pd-open-beam" d="M90 880H510L760 1400H-160Z" />
              <path className="pd-open-joint" d={VOUSSOIRS} />
              <path ref={outlineRef} className="pd-open-outline" d={HOLE} />
              <text
                className="pd-open-initials"
                x={VIEW.width / 2}
                y={VIEW.height / 2 + 2}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {initials.join(' · ')}
              </text>
            </svg>
          </div>
        </div>
      </Intro>

      <div className="pd-top">
        <MotionSwitch locale={locale} />
        <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
      </div>
      <SoundToggle
        className="pd-float"
        labels={{ label: kit('sound.label'), mute: kit('sound.mute'), unmute: kit('sound.unmute') }}
      />

      <main>
        <header className="pd-hero">
          <div className="pd-hero-arch" data-pd-drift="" aria-hidden="true">
            <Beams />
          </div>
          <div className="pd-hero-text">
            <p className="pd-label">{tagline}</p>
            <div className="pd-names-box">
              <Names key={runs} view={view} t={t} run={lit} />
            </div>
            <p className="pd-hero-date">{dateLine(view, data)}</p>
            {place ? <p className="pd-hero-place">{place}</p> : null}
          </div>
          <p className="pd-hero-foot" aria-hidden="true">
            <span className="pd-scroll">{t('common.scroll')}</span>
          </p>
        </header>

        <section className="pd-section pd-letter">
          {guest ? (
            <h2 className="pd-greeting" data-pd-rise="">
              {t('invitation.greeting', { name: guest.name })}
            </h2>
          ) : null}
          {message ? (
            <p className="pd-message" data-pd-rise="">
              {message}
            </p>
          ) : null}
          {guest ? (
            <p className="pd-seats" data-pd-rise="">
              {t.plural('invitation.invite', guest.passes)}
            </p>
          ) : null}
          {guest?.note ? (
            <p className="pd-note" data-pd-rise="">
              <span className="pd-label">{t('invitation.note')}</span>
              {guest.note}
            </p>
          ) : null}
          {data.parents.length > 0 ? (
            <div className="pd-parents" data-pd-rise="">
              <p className="pd-label">{t('invitation.parents')}</p>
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

        {hasDay ? (
          <Section id="day" tone="soft">
            <SectionHead numeral={numeral('day')} title={t('invitation.when')} />
            <p className="pd-day-date" data-pd-rise="">
              {dateLine(view, data)}
            </p>
            {data.sections.countdown.enabled ? (
              <div className="pd-day-count" data-pd-rise="">
                <p className="pd-label">{t('countdown.title')}</p>
                <Countdown view={view} t={t} />
              </div>
            ) : null}
            {data.venues.length > 0 ? <VenueList data={data} view={view} t={t} /> : null}
          </Section>
        ) : null}

        {data.rsvp.enabled && rsvp ? (
          <Rsvp
            data={data}
            view={view}
            t={t}
            guest={guest}
            rsvp={rsvp}
            initials={initials}
            numeral={numeral('rsvp')}
          />
        ) : null}

        {links.site ? (
          <section className="pd-section pd-more">
            <SectionHead numeral={numeral('more')} title={t('invitation.siteTitle')} />
            <p className="pd-lede" data-pd-rise="">
              {t('invitation.siteText')}
            </p>
            <a className="pd-button" href={links.site}>
              {t('invitation.siteLink')}
            </a>
          </section>
        ) : null}
      </main>

      <Footer branding={branding}>
        <Relief initials={initials} label={t('common.moveLight')} />
        {initials.length > 0 ? <p className="pd-hint">{t('common.lightHint')}</p> : null}
        {level === 'minimo' ? null : (
          <button type="button" className="pd-link" onClick={replay}>
            {t('invitation.replay')}
          </button>
        )}
      </Footer>
    </PieceRoot>
  );
}
