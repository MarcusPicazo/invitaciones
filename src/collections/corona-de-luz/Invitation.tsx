'use client';

import { useCallback, useRef, useState, type RefObject } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot, useFinePointer } from '../_runtime';
import { progressIn } from '../_runtime/motion-kit/easings';
import { Intro, type IntroHandle } from '../_runtime/motion-kit/Intro';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import {
  MotionLevelProvider,
  motionFromProps,
  useMotionLevel,
} from '../_runtime/motion-kit/MotionLevel';
import { SoundProvider, SoundToggle, useSound } from '../_runtime/motion-kit/Sound';
import { requestTiltPermission } from '../_runtime/motion-kit/Tilt';

import { CrownStill, Dome } from './art';
import { Crown, type CrownHandle } from './Crown';
import { glide } from './geometry';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion, usePreloadClock } from './motion';
import { Rsvp } from './Rsvp';
import {
  Backdrop,
  Controls,
  Countdown,
  eventDateLine,
  Honoree,
  occasionOf,
  occasionText,
  Section,
  Shine,
  useShine,
  Venues,
  type BackdropHandle,
} from './shared';

import './theme.css';
import './invitation.css';

/**
 * Pieza 1 · invitación personal de Corona de Luz.
 *
 * Apertura: al entrar, los destellos llegan de toda la pantalla, arman la
 * corona y esta desciende hasta el nombre de la festejada. En la variante
 * "cúpula", la corona espera bajo una cúpula de vidrio que se rompe al tocar.
 * Después, la corona gira con el teléfono y la invitación baja hasta la
 * confirmación.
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
  const finePointer = useFinePointer();
  const o = occasionText(t, occasionOf(data));
  const { ref: shineRef, play: playShine, follow: followLink } = useShine();
  const dome = (data.appearance.intro ?? manifest.defaultIntro) === 'cupula';

  const intro = useRef<IntroHandle>(null);
  const crown = useRef<CrownHandle>(null);
  const backdrop = useRef<BackdropHandle>(null);
  const heroRef = useRef<HTMLElement>(null);
  const domeRef = useRef<HTMLDivElement>(null);
  const shardsRef = useRef<HTMLDivElement>(null);
  /** De dónde parte la corona en la variante "cúpula" (se mide al entrar). */
  const from = useRef<{ y: number; width: number } | undefined>(undefined);

  // Detrás de la llegada nada se mueve: la corona despierta al entrar.
  const [entered, setEntered] = useState(false);
  usePreloadClock(level);
  useEntrances(rootRef, entered ? level : 'minimo', [locale, data]);

  // ── Apertura: la corona se arma (o sale de su cúpula) y baja hasta el nombre ──
  const setOpening = useCallback((progress: number | null) => {
    crown.current?.setOpening(progress, from.current);
    const hero = heroRef.current;
    if (progress === null) hero?.style.removeProperty('--cdl-reveal');
    else
      hero?.style.setProperty('--cdl-reveal', glide(progressIn(progress, 0.74, 0.97)).toFixed(4));
  }, []);

  const onEnter = (withSound: boolean) => {
    setEntered(true);
    sound.setEnabled(withSound);
    if (level !== 'minimo') {
      const glass = dome ? domeRef.current?.getBoundingClientRect() : undefined;
      const shards = shardsRef.current;
      from.current = undefined;
      if (glass && glass.width > 0 && shards) {
        // Los trozos de vidrio salen justo de donde estaba la cúpula.
        from.current = { y: glass.top + glass.height * 0.5, width: glass.width * 0.86 };
        shards.style.setProperty('--cdl-dome-x', `${glass.left.toFixed(1)}px`);
        shards.style.setProperty('--cdl-dome-y', `${glass.top.toFixed(1)}px`);
        shards.style.setProperty('--cdl-dome-w', `${glass.width.toFixed(1)}px`);
        shards.dataset.flying = '';
      }
      setOpening(0);
      if (withSound) sound.playCue(from.current ? 'pop' : 'whoosh');
    }
    // El permiso del sensor (iPhone) solo se puede pedir dentro de un toque.
    if (level === 'cine' && !lite) void requestTiltPermission();
  };

  const onDone = () => {
    setOpening(null);
    from.current = undefined;
    delete shardsRef.current?.dataset.flying;
    crown.current?.shower();
  };

  const replay = () => {
    window.scrollTo(0, 0);
    if (intro.current?.replay()) setOpening(0);
  };

  const onConfirmed = useCallback((clientX: number, clientY: number) => {
    backdrop.current?.burst(clientX, clientY);
    crown.current?.spin();
  }, []);

  const tagline = view.text(data.invitation.tagline) || o('tagline');
  const message = view.text(data.invitation.message);
  const place = view.text(data.place);
  const dateLine = eventDateLine(view, data, t);
  const parents = data.parents.map((person) => person.name);
  const awake = entered && level !== 'minimo';

  return (
    <>
      <Backdrop ref={backdrop} lite={lite} awake={awake} />
      <Shine ref={shineRef} />

      <Intro
        ref={intro}
        className="cdl-intro"
        sound
        duration={dome ? 4.4 : 5.4}
        labels={{
          label: kit('intro.label'),
          withSound: kit('intro.withSound'),
          withoutSound: kit('intro.withoutSound'),
          enter: kit('intro.enter'),
          skip: kit('intro.skip'),
        }}
        gate={
          <>
            {dome ? (
              <div ref={domeRef} className="cdl-gate__dome" aria-hidden="true">
                <CrownStill />
                <Dome />
              </div>
            ) : (
              <CrownStill className="cdl-gate__crown" />
            )}
            {guest ? (
              <p className="cdl-gate__guest">
                <span className="cdl-label">{t('gate.for')}</span>
                <strong>{guest.name}</strong>
              </p>
            ) : null}
            <p className="cdl-label cdl-gate__tagline">{tagline}</p>
            <Honoree
              data={data}
              view={view}
              and={t('common.and')}
              as="p"
              className="cdl-gate__name"
            />
            <p className="cdl-gate__date">{dateLine}</p>
            <p className="cdl-label cdl-gate__hint">{t('gate.hint')}</p>
          </>
        }
        onEnter={onEnter}
        onProgress={(progress) => {
          if (progress < 1) setOpening(progress);
        }}
        onDone={onDone}
      >
        {dome ? (
          <div ref={shardsRef} className="cdl-shards">
            <Dome />
          </div>
        ) : null}
      </Intro>

      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playShine}
        label={t('common.controls')}
      >
        <SoundToggle
          className="cdl-controls__sound"
          labels={{
            label: kit('sound.label'),
            mute: kit('sound.mute'),
            unmute: kit('sound.unmute'),
          }}
        />
      </Controls>

      <main className="cdl-main">
        <header ref={heroRef} className="cdl-hero" data-section="hero">
          <Crown ref={crown} awake={entered && !lite} label={t('crown.spin')} />
          <div className="cdl-hero__text">
            <p className="cdl-label cdl-hero__tagline">{tagline}</p>
            <Honoree data={data} view={view} and={t('common.and')} />
            <p className="cdl-hero__date">{dateLine}</p>
            {place ? <p className="cdl-hero__place">{place}</p> : null}
            {entered && level === 'cine' && !lite ? (
              <p className="cdl-hero__hint">
                {t(finePointer ? 'crown.hintPointer' : 'crown.hint')}
              </p>
            ) : null}
          </div>
          <p className="cdl-hero__scroll" aria-hidden="true">
            <span>{t('hero.scroll')}</span>
          </p>
        </header>

        {guest || message ? (
          <section className="cdl-section cdl-letter" data-section="letter">
            {guest ? (
              <>
                <h2 className="cdl-letter__to" data-rise="">
                  {t('invitation.greeting', { name: guest.name })}
                </h2>
                <p className="cdl-letter__passes" data-rise="">
                  {t.plural('invitation.invite', guest.passes)}
                </p>
              </>
            ) : null}
            {message ? (
              <p className="cdl-text cdl-text--lead" data-rise="">
                {message}
              </p>
            ) : null}
            {guest?.note ? (
              <p className="cdl-letter__note" data-rise="">
                {guest.note}
              </p>
            ) : null}
            {parents.length > 0 ? (
              <div className="cdl-letter__parents" data-rise="">
                <p className="cdl-label">{t('invitation.parents')}</p>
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
          <Section id="countdown" title={o('countdown')}>
            <Countdown view={view} t={t} title={o('countdown')} done={o('today')} />
          </Section>
        ) : null}

        <Venues data={data} view={view} t={t} />

        {data.rsvp.enabled && rsvp ? (
          <Rsvp
            data={data}
            view={view}
            t={t}
            guest={guest}
            rsvp={rsvp}
            messageLabel={o('rsvpMessage')}
            onConfirmed={onConfirmed}
          />
        ) : null}

        {links.site || links.album ? (
          <nav className="cdl-section cdl-more" aria-label={t('invitation.linksTitle')}>
            <p className="cdl-label" data-rise="">
              {t('invitation.linksTitle')}
            </p>
            <div className="cdl-more__links" data-rise="">
              {links.site ? (
                <a className="cdl-button" href={links.site} onClick={followLink}>
                  {t('invitation.siteLink')}
                </a>
              ) : null}
              {links.album ? (
                <a className="cdl-button cdl-button--ghost" href={links.album} onClick={followLink}>
                  {t('invitation.albumLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>

      <footer className="cdl-footer">
        {level === 'minimo' ? null : (
          <button type="button" className="cdl-link" onClick={replay}>
            {kit('intro.replay')}
          </button>
        )}
        {branding ? (
          <a className="cdl-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        ) : null}
      </footer>
    </>
  );
}
