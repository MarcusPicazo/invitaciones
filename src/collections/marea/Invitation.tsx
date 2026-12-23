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

import { Monogram, Shoreline, WaveEdge } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Rsvp } from './Rsvp';
import { Sea, type SeaHandle } from './Sea';
import {
  Countdown,
  dateLine,
  Footer,
  initialsOf,
  LanguageButton,
  lightProps,
  MotionSwitch,
  Names,
  Section,
  SectionHead,
  useKitMotion,
  useMareaMotion,
  VenueList,
} from './shared';
import { tideOpening } from './tide';

import './theme.css';
import './invitation.css';

/**
 * Pieza 1: invitación personal de Marea.
 *
 * Llega con el mar al pie de la pantalla y el nombre del invitado. Al entrar
 * (con o sin sonido) la marea sube, cubre todo y al bajar descubre los nombres
 * escritos en la arena. En esa playa el dedo deja huellas que la siguiente ola
 * borra. Debajo: el saludo, el día, los lugares y la confirmación.
 */
export default function Invitation(props: PieceProps) {
  // En el Estudio no hay llegada: la costa despierta de inmediato.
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
  const { data, locale, guest, rsvp, links, branding, mode, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const sound = useSound();
  const rootRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<IntroHandle>(null);
  const tideRef = useRef<HTMLDivElement>(null);
  const seaRef = useRef<SeaHandle>(null);
  /** Dónde espera el agua antes de subir: al pie de la llegada o fuera de la pantalla. */
  const restRef = useRef(80);
  const preview = mode === 'preview';
  // Detrás de la llegada nada se mueve: la playa despierta al entrar.
  const [entered, setEntered] = useState(preview);
  const [writing, setWriting] = useState(false);
  const [runs, setRuns] = useState(0);
  const initials = initialsOf(view);

  useMareaMotion(rootRef, entered ? level : 'minimo', [locale]);

  const writeTide = (progress: number) => {
    const tide = tideOpening(progress, restRef.current);
    const veil = tideRef.current;
    tide.layers.forEach((position, index) => {
      veil?.style.setProperty(`--mr-w${index + 1}`, `${position}%`);
    });
    // Al repetir la apertura no hay llegada que tapar: el agua entra sobre la pieza.
    rootRef.current?.style.setProperty(
      '--mr-back',
      String(restRef.current > 100 ? 0 : tide.backdrop),
    );
  };

  const replay = () => {
    restRef.current = 104;
    writeTide(0);
    if (introRef.current?.replay()) {
      window.scrollTo(0, 0);
      sound.playCue('whoosh');
      setWriting(true);
      setRuns((count) => count + 1);
    }
  };

  // En el Estudio la apertura corre sola cada vez que se monta la pieza.
  const autoplayed = useRef(false);
  useEffect(() => {
    if (!preview || level === 'minimo' || autoplayed.current) return;
    autoplayed.current = true;
    restRef.current = 104;
    const tide = tideOpening(0, 104);
    tide.layers.forEach((position, index) => {
      tideRef.current?.style.setProperty(`--mr-w${index + 1}`, `${position}%`);
    });
    if (introRef.current?.replay()) {
      // Avisa a React fuera del efecto: los nombres se escriben al bajar el agua.
      window.setTimeout(() => {
        setWriting(true);
        setRuns((count) => count + 1);
      }, 0);
    }
  }, [preview, level]);

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);
  const place = view.text(data.place);
  const travel = data.sections.travel.enabled && data.sections.travel.items.length > 0;
  const alive = entered && !lite && level !== 'minimo';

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
      {...lightProps(data)}
    >
      <Intro
        ref={introRef}
        className="mr-intro"
        sound
        duration={5.2}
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
            <p className="mr-label">{guest ? t('gate.for') : tagline}</p>
            <p className="mr-gate-guest">{guest ? guest.name : view.title}</p>
            <p className="mr-gate-from">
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
          if (withSound) sound.playCue('whoosh');
          setWriting(true);
          setRuns((count) => count + 1);
        }}
        onProgress={writeTide}
        onDone={() => seaRef.current?.recede()}
      >
        <div ref={tideRef} className="mr-tide">
          <span className="mr-tide-sun" />
          {/* De atrás hacia adelante: la lámina de espuma, el agua y el agua profunda. */}
          <div className="mr-tide-layer" data-layer="3">
            <WaveEdge seed={0} />
          </div>
          <div className="mr-tide-layer" data-layer="2">
            <WaveEdge seed={1} />
          </div>
          <div className="mr-tide-layer" data-layer="1">
            <WaveEdge seed={2} />
            <WaveEdge seed={0} className="mr-tide-crest" />
            <WaveEdge seed={1} className="mr-tide-crest" />
          </div>
        </div>
      </Intro>

      <div className="mr-top">
        <MotionSwitch locale={locale} />
        <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
      </div>
      <SoundToggle
        className="mr-float"
        labels={{ label: kit('sound.label'), mute: kit('sound.mute'), unmute: kit('sound.unmute') }}
      />

      <main>
        <header className="mr-hero">
          <span className="mr-sun" aria-hidden="true" />
          {alive ? <Sea ref={seaRef} interactive reach={0.3} /> : null}
          <Shoreline />
          <div className="mr-hero-text">
            <p className="mr-label">{tagline}</p>
            <div className="mr-names-box" data-mr-drift="">
              <Names key={runs} view={view} t={t} run={writing} />
            </div>
            <p className="mr-hero-date">{dateLine(view, data)}</p>
            {place ? <p className="mr-hero-place">{place}</p> : null}
          </div>
          <p className="mr-hero-foot" aria-hidden="true">
            {alive ? <span>{t('invitation.sandHint')}</span> : null}
            <span className="mr-scroll">{t('common.scroll')}</span>
          </p>
        </header>

        <section className="mr-section mr-letter">
          {guest ? (
            <h2 className="mr-greeting" data-mr-rise="">
              {t('invitation.greeting', { name: guest.name })}
            </h2>
          ) : null}
          {message ? (
            <p className="mr-message" data-mr-rise="">
              {message}
            </p>
          ) : null}
          {guest ? (
            <p className="mr-seats" data-mr-rise="">
              {t.plural('invitation.invite', guest.passes)}
            </p>
          ) : null}
          {guest?.note ? (
            <p className="mr-note" data-mr-rise="">
              <span className="mr-label">{t('invitation.note')}</span>
              {guest.note}
            </p>
          ) : null}
          {data.parents.length > 0 ? (
            <div className="mr-parents" data-mr-rise="">
              <p className="mr-label">{t('invitation.parents')}</p>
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

        {data.sections.countdown.enabled || data.venues.length > 0 ? (
          <Section id="day" tone="soft">
            <SectionHead title={t('invitation.when')} />
            <p className="mr-day-date" data-mr-rise="">
              {dateLine(view, data)}
            </p>
            {data.sections.countdown.enabled ? (
              <div data-mr-rise="">
                <p className="mr-label">{t('countdown.title')}</p>
                <Countdown view={view} t={t} />
              </div>
            ) : null}
            {data.venues.length > 0 ? <VenueList data={data} view={view} t={t} /> : null}
          </Section>
        ) : null}

        {data.rsvp.enabled && rsvp ? (
          <Rsvp data={data} view={view} t={t} guest={guest} rsvp={rsvp} initials={initials} />
        ) : null}

        {links.site ? (
          <section className="mr-section mr-more">
            <p className="mr-more-title" data-mr-rise="">
              {travel ? t('invitation.travelTitle') : t('invitation.siteTitle')}
            </p>
            {travel ? (
              <p className="mr-lede" data-mr-rise="">
                {t('invitation.travelText')}
              </p>
            ) : null}
            <a className="mr-button" href={links.site}>
              {travel ? t('invitation.travelLink') : t('invitation.siteLink')}
            </a>
          </section>
        ) : null}
      </main>

      <Footer branding={branding}>
        <Monogram initials={initials} />
        {level === 'minimo' ? null : (
          <button type="button" className="mr-link" onClick={replay}>
            {t('invitation.replay')}
          </button>
        )}
      </Footer>
    </PieceRoot>
  );
}
