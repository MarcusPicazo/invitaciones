'use client';

import { useEffect, useRef, useState } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { ease, progressIn } from '../_runtime/motion-kit/easings';
import { Intro, type IntroHandle } from '../_runtime/motion-kit/Intro';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';
import { SoundProvider, SoundToggle, useSound } from '../_runtime/motion-kit/Sound';
import { SplitReveal } from '../_runtime/motion-kit/SplitReveal';

import { Monogram } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Rsvp } from './Rsvp';
import {
  ChapterHead,
  Countdown,
  Footer,
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  numericDate,
  useVeloMotion,
  VenueList,
} from './shared';

import './theme.css';
import './invitation.css';

/**
 * Pieza 1: invitación personal de Velo.
 *
 * Llega cubierta por un velo de seda con el nombre del invitado. Al entrar (con
 * o sin sonido) el velo se levanta en dos capas y descubre los nombres, que
 * ganan peso letra por letra. Debajo: el saludo, el día, los lugares y la
 * confirmación de asistencia.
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
        <header className="vl-hero">
          <p className="vl-label vl-hero-tag">{tagline}</p>
          <div className="vl-names-box" data-vl-drift="">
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
        </header>

        <section className="vl-section vl-letter">
          {guest ? (
            <SplitReveal
              as="h2"
              className="vl-greeting"
              text={t('invitation.greeting', { name: guest.name })}
              by="lines"
              mask
            />
          ) : null}
          {message ? (
            <p className="vl-message" data-vl-rise="">
              {message}
            </p>
          ) : null}
          {guest ? (
            <p className="vl-seats" data-vl-rise="">
              {t.plural('invitation.invite', guest.passes)}
            </p>
          ) : null}
          {guest?.note ? (
            <p className="vl-note" data-vl-rise="">
              <span className="vl-label">{t('invitation.note')}</span>
              {guest.note}
            </p>
          ) : null}
          {data.parents.length > 0 ? (
            <div className="vl-parents" data-vl-rise="">
              <p className="vl-label">{t('invitation.parents')}</p>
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
          <section className="vl-section vl-day" data-tone="soft">
            <ChapterHead title={t('invitation.when')} />
            <p className="vl-day-date" data-vl-rise="">
              {longDate}
            </p>
            {data.sections.countdown.enabled ? <Countdown view={view} t={t} /> : null}
            {data.venues.length > 0 ? <VenueList data={data} view={view} t={t} /> : null}
          </section>
        ) : null}

        {data.rsvp.enabled && rsvp ? (
          <Rsvp data={data} view={view} t={t} guest={guest} rsvp={rsvp} initials={initials} />
        ) : null}

        {links.site ? (
          <section className="vl-section vl-more">
            <p className="vl-more-title" data-vl-rise="">
              {t('invitation.siteTitle')}
            </p>
            <a className="vl-button" href={links.site}>
              {t('invitation.siteLink')}
            </a>
          </section>
        ) : null}
      </main>

      <Footer branding={branding}>
        <Monogram initials={initials} />
        {level === 'minimo' ? null : (
          <button type="button" className="vl-link" onClick={replay}>
            {t('invitation.replay')}
          </button>
        )}
      </Footer>
    </PieceRoot>
  );
}
