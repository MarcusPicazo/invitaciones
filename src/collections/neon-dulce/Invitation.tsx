'use client';

import { useCallback, useRef, useState, type RefObject } from 'react';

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

import { Neon, SignArt } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion, usePreloadClock } from './motion';
import { Rsvp } from './Rsvp';
import {
  Backdrop,
  Blackout,
  Controls,
  Countdown,
  eventDateLine,
  Marquee,
  marqueeItems,
  NeonName,
  occasionOf,
  occasionText,
  Section,
  useBlackout,
  Venues,
} from './shared';
import { Stickers } from './Stickers';
import { restReveal, tubeGlow, tubeStart } from './tubes';

import './theme.css';
import './invitation.css';

/**
 * Pieza 1 · invitación personal de Neón Dulce.
 *
 * Apertura: la pantalla se queda a oscuras y el nombre se enciende tubo por
 * tubo, con su parpadeo. En la variante "historias", lo esencial se cuenta en
 * tarjetas que avanzan con un toque. Después: stickers para arrastrar y lanzar
 * (con una lámina secreta debajo) y la confirmación manteniendo presionado.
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
  const o = occasionText(t, occasionOf(data));
  const { ref: blackoutRef, play: playBlackout, follow: followLink } = useBlackout();
  const stories = (data.appearance.intro ?? manifest.defaultIntro) === 'historias';

  const intro = useRef<IntroHandle>(null);
  const heroRef = useRef<HTMLElement>(null);
  /** Cuántos tubos llevan encendidos, para que cada uno suene una sola vez. */
  const litCount = useRef(0);

  // Detrás de la llegada nada se mueve: la pieza despierta al entrar.
  const [entered, setEntered] = useState(false);
  usePreloadClock(level);
  useEntrances(rootRef, entered ? level : 'minimo', [locale, data, stories]);

  // ── Apertura: el letrero se enciende tubo por tubo ──
  const setOpening = useCallback(
    (progress: number | null) => {
      const hero = heroRef.current;
      if (!hero) return;
      const tubes = hero.querySelectorAll<HTMLElement>('.nd-name .nd-tube__lit');
      if (progress === null) {
        tubes.forEach((tube) => tube.style.removeProperty('opacity'));
        hero.style.removeProperty('--nd-reveal');
        delete hero.dataset.opening;
        return;
      }
      hero.dataset.opening = '';
      hero.style.setProperty('--nd-reveal', restReveal(progress).toFixed(3));
      let lit = 0;
      tubes.forEach((tube, index) => {
        tube.style.opacity = tubeGlow(progress, index, tubes.length).toFixed(2);
        if (progress >= tubeStart(index, tubes.length)) lit += 1;
      });
      if (lit > litCount.current) sound.playCue('tick');
      litCount.current = lit;
    },
    [sound],
  );

  const onEnter = (withSound: boolean) => {
    setEntered(true);
    sound.setEnabled(withSound);
    litCount.current = 0;
    if (level !== 'minimo') setOpening(0);
  };

  const replay = () => {
    window.scrollTo(0, 0);
    litCount.current = 0;
    if (intro.current?.replay()) setOpening(0);
  };

  const scrollOn = () => {
    heroRef.current?.nextElementSibling?.scrollIntoView({
      behavior: level === 'minimo' ? 'auto' : 'smooth',
    });
  };

  const tagline = view.text(data.invitation.tagline) || o('tagline');
  const message = view.text(data.invitation.message);
  const place = view.text(data.place);
  const dateLine = eventDateLine(view, data, t);
  const parents = data.parents.map((person) => person.name);
  const marquee = marqueeItems(view, data, o('marquee'), t('common.and'));
  const name = <NeonName data={data} view={view} and={t('common.and')} />;

  return (
    <>
      <Backdrop />
      <Blackout ref={blackoutRef} />

      <Intro
        ref={intro}
        className="nd-intro"
        sound
        duration={stories ? 3.4 : 5.2}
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
              <p className="nd-gate__guest">
                <span className="nd-label">{t('gate.for')}</span>
                <strong>{guest.name}</strong>
              </p>
            ) : null}
            <p className="nd-label nd-gate__tagline">{tagline}</p>
            <NeonName
              data={data}
              view={view}
              and={t('common.and')}
              as="p"
              className="nd-gate__name"
            />
            <p className="nd-gate__date">{dateLine}</p>
            <p className="nd-label nd-gate__hint">{t('gate.hint')}</p>
          </>
        }
        onEnter={onEnter}
        onProgress={(progress) => {
          if (progress < 1) setOpening(progress);
        }}
        onDone={() => setOpening(null)}
      />

      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playBlackout}
        label={t('common.controls')}
      >
        <SoundToggle
          className="nd-controls__sound"
          labels={{
            label: kit('sound.label'),
            mute: kit('sound.mute'),
            unmute: kit('sound.unmute'),
          }}
        />
      </Controls>

      <main className="nd-main">
        {stories ? (
          <header ref={heroRef} className="nd-hero nd-hero--stories" data-section="hero">
            <Stories
              className="nd-stories"
              label={t('stories.label')}
              autoAdvanceMs={entered ? 6000 : undefined}
              labels={{
                next: kit('stories.next'),
                previous: kit('stories.previous'),
                pause: kit('stories.pause'),
                play: kit('stories.play'),
                progress: (current, total) => kit('stories.progress', { current, total }),
              }}
              onEnd={scrollOn}
            >
              <div className="nd-story">
                <p className="nd-label nd-hero__rest">{tagline}</p>
                {name}
                <p className="nd-hero__date nd-hero__rest">{dateLine}</p>
              </div>
              <div className="nd-story">
                <p className="nd-label">{t('stories.when')}</p>
                <p className="nd-story__big nd-lit">
                  {view.date({ day: 'numeric', month: 'long' })}
                </p>
                <p className="nd-hero__date">
                  {t('hero.at', {
                    date: view.date({ weekday: 'long' }),
                    time: view.time(data.time),
                  })}
                </p>
              </div>
              {data.venues.length > 0 || place ? (
                <div className="nd-story">
                  <p className="nd-label">{t('stories.where')}</p>
                  {data.venues.slice(0, 3).map((venue) => (
                    <p key={venue.id} className="nd-story__venue">
                      <strong>{venue.name}</strong>
                      {venue.time ? <span>{view.time(venue.time)}</span> : null}
                    </p>
                  ))}
                  {place ? <p className="nd-hero__date">{place}</p> : null}
                </div>
              ) : null}
              <div className="nd-story">
                <SignArt number={o('number')} className="nd-story__sign" />
                <p className="nd-text">{t('stories.last')}</p>
                <button type="button" className="nd-button" onClick={scrollOn}>
                  {t('stories.lastAction')}
                </button>
              </div>
            </Stories>
          </header>
        ) : (
          <header ref={heroRef} className="nd-hero" data-section="hero">
            <div className="nd-hero__deco" aria-hidden="true">
              <Neon name="heart" tone={2} className="nd-hero__doodle nd-hero__doodle--a" />
              <Neon name="star" tone={1} className="nd-hero__doodle nd-hero__doodle--b" />
              <Neon name="bolt" tone={2} className="nd-hero__doodle nd-hero__doodle--c" />
            </div>
            <div className="nd-hero__text">
              <span className="nd-hero__number nd-hero__rest" aria-hidden="true">
                {o('number')}
              </span>
              <p className="nd-label nd-hero__rest">{tagline}</p>
              {name}
              <div className="nd-hero__rest">
                <p className="nd-hero__date">{dateLine}</p>
                {place ? <p className="nd-hero__place">{place}</p> : null}
              </div>
            </div>
            <p className="nd-hero__scroll nd-hero__rest" aria-hidden="true">
              <span>{t('hero.scroll')}</span>
            </p>
          </header>
        )}

        <Marquee items={marquee} />

        {guest || message ? (
          <section className="nd-section nd-letter" data-section="letter">
            {guest ? (
              <>
                <h2 className="nd-letter__to" data-rise="">
                  {t('invitation.greeting', { name: guest.name })}
                </h2>
                <p className="nd-letter__passes" data-rise="">
                  {t.plural('invitation.invite', guest.passes)}
                </p>
              </>
            ) : null}
            {message ? (
              <p className="nd-text nd-text--lead" data-rise="">
                {message}
              </p>
            ) : null}
            {guest?.note ? (
              <p className="nd-letter__note" data-rise="">
                {guest.note}
              </p>
            ) : null}
            {parents.length > 0 ? (
              <div className="nd-letter__parents" data-rise="">
                <p className="nd-label">{t('invitation.parents')}</p>
                <ul>
                  {parents.map((parent, index) => (
                    <li key={index}>{parent}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}

        <Section
          id="stickers"
          title={t('stickers.title')}
          lead={t('stickers.lead')}
          className="nd-stickers"
        >
          <Stickers t={t} lite={lite} />
        </Section>

        {data.sections.countdown.enabled ? (
          <Section id="countdown" title={o('countdown')}>
            <Countdown view={view} t={t} title={o('countdown')} done={o('today')} />
          </Section>
        ) : null}

        <Venues data={data} view={view} t={t} />

        <Marquee items={marquee} reverse />

        {data.rsvp.enabled && rsvp ? (
          <Rsvp
            data={data}
            view={view}
            t={t}
            guest={guest}
            rsvp={rsvp}
            messageLabel={o('rsvpMessage')}
          />
        ) : null}

        {links.site || links.album ? (
          <nav className="nd-section nd-more" aria-label={t('invitation.linksTitle')}>
            <p className="nd-label" data-rise="">
              {t('invitation.linksTitle')}
            </p>
            <div className="nd-more__links" data-rise="">
              {links.site ? (
                <a className="nd-button" href={links.site} onClick={followLink}>
                  {t('invitation.siteLink')}
                </a>
              ) : null}
              {links.album ? (
                <a className="nd-button nd-button--ghost" href={links.album} onClick={followLink}>
                  {t('invitation.albumLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>

      <footer className="nd-footer">
        {level === 'minimo' ? null : (
          <button type="button" className="nd-link" onClick={replay}>
            {kit('intro.replay')}
          </button>
        )}
        {branding ? (
          <a className="nd-footer__brand" href={branding.href} target="_top">
            {branding.label}
          </a>
        ) : null}
      </footer>
    </>
  );
}
