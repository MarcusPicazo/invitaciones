'use client';

import { useCallback, useRef, useState, type CSSProperties, type RefObject } from 'react';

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
import { Stories } from '../_runtime/motion-kit/Stories';

import { CapToss, type CapTossHandle } from './CapToss';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion, usePreloadClock } from './motion';
import { Rsvp } from './Rsvp';
import {
  Confetti,
  Controls,
  Countdown,
  eventDateLine,
  Graduate,
  graduateOf,
  Marquee,
  Section,
  sectionCounter,
  Sweep,
  useSweep,
  Venues,
  type ConfettiHandle,
} from './shared';
import { classYearOf, startYearOf, yearAt } from './toss.logic';

import './theme.css';
import './invitation.css';

/**
 * Pieza 1 · invitación personal de Promoción.
 *
 * Llegada: "Cargando… Lic. Valentina", el nombre con el título que estrena.
 * Apertura: los años de la carrera corren hasta el de la graduación y, al
 * terminar, el birrete vuela entre confeti. Después el invitado puede lanzarlo
 * con el dedo las veces que quiera, y la invitación baja hasta la confirmación
 * (mantener presionado). La variante "historias" cuenta lo mismo en tarjetas
 * que avanzan con un toque.
 */
export default function Invitation(props: PieceProps) {
  const motion = useKitMotion(motionFromProps(props));
  const rootRef = useRef<HTMLDivElement>(null);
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
      <MotionLevelProvider value={motion}>
        <SoundProvider music={props.data.appearance.music}>
          <InvitationBody {...props} rootRef={rootRef} />
        </SoundProvider>
      </MotionLevelProvider>
    </PieceRoot>
  );
}

function InvitationBody(props: PieceProps & { rootRef: RefObject<HTMLDivElement | null> }) {
  const { data, locale, guest, rsvp, links, branding, lite, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const sound = useSound();
  const info = graduateOf(data, view, t);
  const { ref: sweepRef, play: playSweep, follow: followLink } = useSweep();
  const stories = (data.appearance.intro ?? manifest.defaultIntro) === 'historias';

  const intro = useRef<IntroHandle>(null);
  const cap = useRef<CapTossHandle>(null);
  const confetti = useRef<ConfettiHandle>(null);
  const yearRef = useRef<HTMLParagraphElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  // Detrás de la llegada nada se mueve: la pieza despierta al entrar.
  const [entered, setEntered] = useState(false);
  usePreloadClock(level);
  useEntrances(rootRef, entered ? level : 'minimo', [locale, data, stories]);

  const fromYear = startYearOf(data);
  const toYear = classYearOf(data);
  const yearText = (year: number) => view.number(year, { useGrouping: false });

  // ── Apertura: los años corren hasta el de la graduación ──
  const setOpening = (progress: number) => {
    if (yearRef.current) yearRef.current.textContent = yearText(yearAt(progress, fromYear, toYear));
    barRef.current?.style.setProperty('transform', `scaleX(${Math.min(1, progress / 0.72)})`);
  };

  const onEnter = (withSound: boolean) => {
    setEntered(true);
    sound.setEnabled(withSound);
    if (level !== 'minimo') {
      setOpening(0);
      if (withSound) sound.playCue('tick');
    }
  };

  // Al terminar (o saltar) la apertura, el birrete vuela solo una vez.
  const onDone = () => {
    if (level !== 'minimo' && !stories) cap.current?.toss();
  };

  const replay = () => {
    window.scrollTo(0, 0);
    if (intro.current?.replay()) setOpening(0);
  };

  const burst = useCallback((clientX: number, clientY: number) => {
    confetti.current?.burst(clientX, clientY);
  }, []);
  const onApex = (clientX: number, clientY: number) => {
    burst(clientX, clientY);
    sound.playCue('pop');
  };

  const tagline = view.text(data.invitation.tagline) || t('hero.tagline');
  const message = view.text(data.invitation.message);
  const place = view.text(data.place);
  const dateLine = eventDateLine(view, data, t);
  const classOf = t('common.classOf', { year: info.year });
  const parents = data.parents.map((person) => person.name);
  const awake = entered && level !== 'minimo' && !lite;
  const next = sectionCounter(view);
  const firstVenue = data.venues[0];
  const titledLength = Math.max(7, ...info.titled.split(/\s+/).map((word) => word.length));

  const letter =
    guest || message ? (
      <>
        {guest ? (
          <>
            <h2 className="pr-letter__to" data-rise="">
              {t('invitation.greeting', { name: guest.name })}
            </h2>
            <p className="pr-letter__passes" data-rise="">
              {t.plural('invitation.invite', guest.passes)}
            </p>
          </>
        ) : null}
        {message ? (
          <p className="pr-text pr-text--lead" data-rise="">
            {message}
          </p>
        ) : null}
        {guest?.note ? (
          <p className="pr-letter__note" data-rise="">
            {guest.note}
          </p>
        ) : null}
      </>
    ) : null;

  const toss = (
    <CapToss
      ref={cap}
      live={awake}
      label={t('toss.label')}
      hint={t(awake ? 'toss.hint' : 'toss.hintTap')}
      done={t('toss.done')}
      onApex={onApex}
    />
  );

  return (
    <>
      <Confetti ref={confetti} on={awake} />
      <Sweep ref={sweepRef} />

      <Intro
        ref={intro}
        className="pr-intro"
        sound
        duration={4.2}
        labels={{
          label: kit('intro.label'),
          withSound: kit('intro.withSound'),
          withoutSound: kit('intro.withoutSound'),
          enter: kit('intro.enter'),
          skip: kit('intro.skip'),
        }}
        gate={
          <>
            {guest ? (
              <p className="pr-gate__guest">
                <span className="pr-label">{t('gate.for')}</span>
                <strong>{guest.name}</strong>
              </p>
            ) : null}
            <p className="pr-gate__loading">
              <span>{t('gate.loading')}</span>
              <span className="pr-gate__bar" aria-hidden="true" />
            </p>
            <p className="pr-gate__name" style={{ '--pr-len': titledLength } as CSSProperties}>
              {info.titled}
            </p>
            <p className="pr-label pr-gate__class">
              {[info.school, classOf].filter(Boolean).join(' · ')}
            </p>
            <p className="pr-gate__date">{dateLine}</p>
          </>
        }
        onEnter={onEnter}
        onProgress={(progress) => {
          if (progress < 1) setOpening(progress);
        }}
        onDone={onDone}
      >
        <div className="pr-opening">
          <p className="pr-label">{t('opening.label')}</p>
          <p ref={yearRef} className="pr-opening__year">
            {yearText(fromYear)}
          </p>
          <span className="pr-opening__bar">
            <span ref={barRef} />
          </span>
        </div>
      </Intro>

      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playSweep}
        label={t('common.controls')}
      >
        <SoundToggle
          className="pr-controls__sound"
          labels={{
            label: kit('sound.label'),
            mute: kit('sound.mute'),
            unmute: kit('sound.unmute'),
          }}
        />
      </Controls>

      <main className="pr-main">
        {stories ? (
          <header className="pr-deck" data-section="hero">
            <Stories
              className="pr-stories"
              label={t('stories.label')}
              labels={{
                next: kit('stories.next'),
                previous: kit('stories.previous'),
                pause: kit('stories.pause'),
                play: kit('stories.play'),
                progress: (current, total) => kit('stories.progress', { current, total }),
              }}
              onEnd={() =>
                document
                  .getElementById(data.rsvp.enabled && rsvp ? 'pr-rsvp' : 'pr-after')
                  ?.scrollIntoView({ behavior: level === 'minimo' ? 'auto' : 'smooth' })
              }
            >
              <div className="pr-story pr-story--name">
                <p className="pr-label">{tagline}</p>
                <Graduate info={info} />
                {info.degree ? <p className="pr-story__line">{info.degree}</p> : null}
                <p className="pr-label">{[info.school, classOf].filter(Boolean).join(' · ')}</p>
                <p className="pr-story__hint">{t('stories.hint')}</p>
              </div>
              <div className="pr-story pr-story--date">
                <p className="pr-label">{t('stories.when')}</p>
                <p className="pr-story__huge">{view.date({ day: 'numeric' })}</p>
                <p className="pr-story__line">{view.date({ month: 'long', year: 'numeric' })}</p>
                <p className="pr-story__line">
                  {view.date({ weekday: 'long' })} · {view.time(data.time)}
                </p>
              </div>
              {firstVenue || place ? (
                <div className="pr-story pr-story--place">
                  <p className="pr-label">{t('stories.where')}</p>
                  <p className="pr-story__big">{firstVenue?.name ?? place}</p>
                  {firstVenue?.address ? (
                    <p className="pr-story__line">{firstVenue.address}</p>
                  ) : null}
                  {firstVenue && place ? <p className="pr-label">{place}</p> : null}
                </div>
              ) : null}
              <div className="pr-story pr-story--you">
                <p className="pr-label">{t('stories.you')}</p>
                <p className="pr-story__big">
                  {guest ? t('invitation.greeting', { name: guest.name }) : t('stories.last')}
                </p>
                {guest ? (
                  <p className="pr-story__line">{t.plural('invitation.invite', guest.passes)}</p>
                ) : null}
                <p className="pr-story__hint">{t('stories.end')}</p>
              </div>
            </Stories>
          </header>
        ) : (
          <header className="pr-hero" data-section="hero">
            <p className="pr-hero__year" aria-hidden="true">
              {info.year}
            </p>
            <div className="pr-hero__text">
              <p className="pr-label pr-hero__tagline">{tagline}</p>
              <Graduate info={info} />
              {info.degree ? <p className="pr-hero__degree">{info.degree}</p> : null}
              <p className="pr-label pr-hero__class">
                {[info.school, classOf].filter(Boolean).join(' · ')}
              </p>
              <p className="pr-hero__date">{dateLine}</p>
              {place ? <p className="pr-hero__place">{place}</p> : null}
            </div>
            {toss}
          </header>
        )}

        <Marquee words={[classOf, info.name, t('marquee.cheer')]} />

        <div id="pr-after">
          {stories ? (
            <section className="pr-section pr-tossing" data-section="toss">
              <p className="pr-label" data-rise="">
                {t('toss.title')}
              </p>
              {toss}
            </section>
          ) : null}

          {letter || parents.length > 0 ? (
            <section className="pr-section pr-letter" data-section="letter">
              {letter}
              {parents.length > 0 ? (
                <div className="pr-letter__parents" data-rise="">
                  <p className="pr-label">{t('invitation.parents')}</p>
                  <ul>
                    {parents.map((name, index) => (
                      <li key={index}>{name}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}

          {data.sections.countdown.enabled ? (
            <Section id="countdown" number={next()} title={t('countdown.title')}>
              <Countdown view={view} t={t} />
            </Section>
          ) : null}

          <Venues
            data={data}
            view={view}
            t={t}
            number={data.venues.length > 0 ? next() : undefined}
          />

          {data.rsvp.enabled && rsvp ? (
            <Rsvp
              data={data}
              view={view}
              t={t}
              kit={kit}
              guest={guest}
              rsvp={rsvp}
              number={next()}
              onConfirmed={burst}
            />
          ) : null}

          {links.site || links.album ? (
            <nav className="pr-section pr-more" aria-label={t('invitation.linksTitle')}>
              <p className="pr-label" data-rise="">
                {t('invitation.linksTitle')}
              </p>
              <div className="pr-more__links" data-rise="">
                {links.site ? (
                  <a className="pr-button" href={links.site} onClick={followLink}>
                    {t('invitation.siteLink')}
                  </a>
                ) : null}
                {links.album ? (
                  <a className="pr-button pr-button--ghost" href={links.album} onClick={followLink}>
                    {t('invitation.albumLink')}
                  </a>
                ) : null}
              </div>
            </nav>
          ) : null}
        </div>
      </main>

      <footer className="pr-footer">
        {level === 'minimo' ? null : (
          <button type="button" className="pr-link" onClick={replay}>
            {kit('intro.replay')}
          </button>
        )}
        {branding ? (
          <a className="pr-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        ) : null}
      </footer>
    </>
  );
}
