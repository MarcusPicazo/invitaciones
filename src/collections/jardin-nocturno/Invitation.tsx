'use client';

import { useCallback, useEffect, useId, useRef, useState, type RefObject } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot, useRsvpForm } from '../_runtime';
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

import { CONFIRM_BRANCH, Moon, StringLights, Veil } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useJardinMotion, useKitMotion, usePreloadClock } from './motion';
import {
  Controls,
  Countdown,
  eventDateLine,
  Garden,
  LeafCurtain,
  Names,
  Section,
  useLeafCurtain,
  Venues,
  type GardenHandle,
} from './shared';

import './theme.css';

/** Arranque y final suaves para la apertura (las ramas pesan; la luciérnaga no corre). */
const glide = (t: number) => t * t * (3 - 2 * t);

/**
 * Pieza 1 · invitación personal de Jardín Nocturno.
 *
 * Apertura: dos ramas cierran el paso; al entrar se apartan y una luciérnaga
 * escribe los nombres. Después se camina por el jardín hasta la confirmación,
 * donde se enciende la guirnalda.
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
  const form = useRsvpForm(guest, rsvp);
  const sound = useSound();
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useLeafCurtain();
  const ids = useId();

  const intro = useRef<IntroHandle>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLHeadingElement>(null);
  const garden = useRef<GardenHandle>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // Detrás de la llegada nada se mueve: el jardín despierta al entrar.
  const [entered, setEntered] = useState(false);
  usePreloadClock(level);
  useJardinMotion(rootRef, entered ? level : 'minimo', [locale, data]);

  // ── Apertura: las ramas se apartan y la luciérnaga escribe los nombres ──
  const setWriting = useCallback((progress: number | null) => {
    const names = namesRef.current;
    const veil = veilRef.current;
    if (progress === null) {
      names?.removeAttribute('data-writing');
      names?.style.removeProperty('--jn-write');
      veil?.style.setProperty('--jn-open', '1');
      return;
    }
    names?.setAttribute('data-writing', '');
    names?.style.setProperty('--jn-write', glide(progressIn(progress, 0.3, 0.96)).toFixed(4));
    veil?.style.setProperty('--jn-open', glide(progressIn(progress, 0.02, 0.58)).toFixed(4));
  }, []);

  const onEnter = (withSound: boolean) => {
    setEntered(true);
    sound.setEnabled(withSound);
    if (level !== 'minimo') {
      setWriting(0);
      if (withSound) sound.playCue('whoosh');
    }
    // El permiso del sensor (iPhone) solo se puede pedir dentro de un toque.
    if (level === 'cine' && !lite) void requestTiltPermission();
  };

  const replay = () => {
    window.scrollTo(0, 0);
    if (intro.current?.replay()) setWriting(0);
  };

  // Al confirmar: las luciérnagas salen de la tarjeta y suena la campanita.
  const wasDone = useRef(form.status === 'done');
  useEffect(() => {
    const isDone = form.status === 'done';
    if (isDone && !wasDone.current) {
      const box = doneRef.current?.getBoundingClientRect();
      if (box) garden.current?.burst(box.left + box.width / 2, box.top + box.height / 3);
      sound.playCue('chime');
    }
    wasDone.current = isDone;
  }, [form.status, sound]);

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);
  const place = view.text(data.place);
  const dateLine = eventDateLine(view, data, t);

  return (
    <>
      <Garden ref={garden} lite={lite} awake={entered && level !== 'minimo'} />
      <LeafCurtain ref={curtainRef} />

      <Intro
        ref={intro}
        className="jn-intro"
        sound
        duration={5.2}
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
              <p className="jn-gate__guest">
                <span className="jn-label">{t('gate.for')}</span>
                <strong>{guest.name}</strong>
              </p>
            ) : null}
            <Names view={view} and={t('common.and')} as="p" className="jn-gate__names" />
            <p className="jn-gate__date">{dateLine}</p>
            <p className="jn-label jn-gate__hint">{t('gate.hint')}</p>
          </>
        }
        onEnter={onEnter}
        onProgress={(progress) => setWriting(progress >= 1 ? null : progress)}
        onDone={() => setWriting(null)}
      >
        <div ref={veilRef} className="jn-veil">
          <Veil />
        </div>
      </Intro>

      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playCurtain}
        label={t('common.controls')}
      >
        <SoundToggle
          className="jn-controls__sound"
          labels={{
            label: kit('sound.label'),
            mute: kit('sound.mute'),
            unmute: kit('sound.unmute'),
          }}
        />
      </Controls>

      <main className="jn-main">
        <header className="jn-hero" data-section="hero">
          <Moon />
          <p className="jn-label jn-hero__tagline">{tagline}</p>
          <Names ref={namesRef} view={view} and={t('common.and')} />
          <p className="jn-hero__date">{dateLine}</p>
          {place ? <p className="jn-hero__place">{place}</p> : null}
          <p className="jn-hero__scroll" aria-hidden="true">
            <span>{t('hero.scroll')}</span>
          </p>
        </header>

        {guest || message ? (
          <section className="jn-section jn-letter" data-section="letter">
            {guest ? (
              <>
                <h2 className="jn-letter__to" data-rise="">
                  {t('invitation.greeting', { name: guest.name })}
                </h2>
                <p className="jn-letter__passes" data-rise="">
                  {t.plural('invitation.invite', guest.passes)}
                </p>
              </>
            ) : null}
            {message ? (
              <p className="jn-text jn-text--lead" data-rise="">
                {message}
              </p>
            ) : null}
            {guest?.note ? (
              <p className="jn-letter__note" data-rise="">
                {guest.note}
              </p>
            ) : null}
          </section>
        ) : null}

        {data.sections.countdown.enabled ? (
          <Section id="countdown" title={t('countdown.title')}>
            <Countdown view={view} t={t} />
          </Section>
        ) : null}

        <Venues data={data} view={view} t={t} />

        {data.rsvp.enabled && rsvp ? (
          <section
            className="jn-section jn-rsvp"
            data-section="rsvp"
            aria-labelledby={`${ids}-rsvp`}
          >
            <StringLights />
            <div className="jn-card" data-rise="">
              <h2 id={`${ids}-rsvp`} className="jn-title jn-title--card">
                {t('rsvp.title')}
              </h2>
              {data.rsvp.deadline && form.status !== 'done' ? (
                <p className="jn-label">
                  {t('rsvp.deadline', {
                    date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
                  })}
                </p>
              ) : null}

              {form.status === 'done' && form.saved ? (
                <div ref={doneRef} className="jn-done" role="status">
                  <svg className="jn-done__branch" viewBox="0 0 160 84" aria-hidden="true">
                    <path className="jn-sprig__stem" d={CONFIRM_BRANCH.stem} />
                    <path className="jn-sprig__leaves" d={CONFIRM_BRANCH.leaves} />
                    <circle className="jn-done__halo" cx="150" cy="14" r="13" />
                    <circle className="jn-sprig__light" cx="150" cy="14" r="4" />
                  </svg>
                  {form.saved.attending ? (
                    <p className="jn-done__title">{t('rsvp.doneTitle')}</p>
                  ) : null}
                  <p className="jn-text">
                    {form.saved.attending
                      ? t.plural('rsvp.doneYes', form.saved.passes)
                      : t('rsvp.doneNo')}
                  </p>
                  {form.closed ? null : (
                    <button type="button" className="jn-link" onClick={form.edit}>
                      {t('rsvp.edit')}
                    </button>
                  )}
                </div>
              ) : form.closed ? (
                <p className="jn-text">{t('rsvp.closed')}</p>
              ) : (
                <form
                  className="jn-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void form.submit();
                  }}
                >
                  <div className="jn-choice" role="group" aria-labelledby={`${ids}-rsvp`}>
                    <button
                      type="button"
                      aria-pressed={form.attending === true}
                      onClick={() => form.setAttending(true)}
                    >
                      {t('rsvp.yes')}
                    </button>
                    <button
                      type="button"
                      aria-pressed={form.attending === false}
                      onClick={() => form.setAttending(false)}
                    >
                      {t('rsvp.no')}
                    </button>
                  </div>

                  {form.attending && form.maxPasses > 1 ? (
                    <div className="jn-stepper" role="group" aria-labelledby={`${ids}-passes`}>
                      <span id={`${ids}-passes`}>{t('rsvp.passes')}</span>
                      <div className="jn-stepper__row">
                        <button
                          type="button"
                          aria-label={t('rsvp.fewer')}
                          disabled={form.passes <= 1}
                          onClick={() => form.setPasses(form.passes - 1)}
                        >
                          −
                        </button>
                        <output aria-live="polite">{view.number(form.passes)}</output>
                        <button
                          type="button"
                          aria-label={t('rsvp.more')}
                          disabled={form.passes >= form.maxPasses}
                          onClick={() => form.setPasses(form.passes + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {form.attending && data.rsvp.askDiet ? (
                    <label className="jn-field">
                      <span>{t('rsvp.diet')}</span>
                      <input
                        type="text"
                        maxLength={200}
                        value={form.diet}
                        onChange={(event) => form.setDiet(event.target.value)}
                      />
                    </label>
                  ) : null}

                  {data.rsvp.askMessage ? (
                    <label className="jn-field">
                      <span>{t('rsvp.message')}</span>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={form.message}
                        onChange={(event) => form.setMessage(event.target.value)}
                      />
                    </label>
                  ) : null}

                  <button type="submit" className="jn-button" disabled={!form.canSubmit}>
                    {form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}
                  </button>
                  {form.status === 'error' ? (
                    <p className="jn-form__error" role="alert">
                      {t('rsvp.error')}
                    </p>
                  ) : null}
                </form>
              )}
            </div>
          </section>
        ) : null}

        {links.site || links.album ? (
          <nav className="jn-section jn-more" aria-label={t('invitation.linksTitle')}>
            <p className="jn-label" data-rise="">
              {t('invitation.linksTitle')}
            </p>
            <div className="jn-more__links" data-rise="">
              {links.site ? (
                <a className="jn-button" href={links.site} onClick={followLink}>
                  {t('invitation.siteLink')}
                </a>
              ) : null}
              {links.album ? (
                <a className="jn-button jn-button--ghost" href={links.album} onClick={followLink}>
                  {t('invitation.albumLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>

      <footer className="jn-footer">
        {level === 'minimo' ? null : (
          <button type="button" className="jn-link" onClick={replay}>
            {kit('intro.replay')}
          </button>
        )}
        {branding ? (
          <a className="jn-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        ) : null}
      </footer>
    </>
  );
}
