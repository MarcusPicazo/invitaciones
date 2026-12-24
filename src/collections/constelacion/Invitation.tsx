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
import { requestTiltPermission } from '../_runtime/motion-kit/Tilt';

import { Atlas, Horizon } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Opening } from './Opening';
import { Rsvp } from './Rsvp';
import {
  Controls,
  Countdown,
  eventDateLine,
  initialsOf,
  nameLines,
  Names,
  Section,
  StarCurtain,
  useConstelacionMotion,
  useKitMotion,
  usePreloadClock,
  useStarCurtain,
  VenueList,
} from './shared';
import { Sky, type SkyHandle } from './Sky';
import { wrapLine } from './stars';

import './theme.css';
import './invitation.css';

/**
 * Pieza 1 · invitación personal de Constelación.
 *
 * Apertura: el polvo de estrellas se reorganiza hasta formar los nombres y la
 * constelación se une línea a línea. Después se baja del cielo (portada) a la
 * tierra (el horizonte con el lugar de la boda), pasando por la confirmación,
 * donde el invitado enciende su estrella en el cielo de la pareja.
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
  const { data, locale, mode, guest, rsvp, links, branding, lite, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const sound = useSound();
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useStarCurtain();

  const intro = useRef<IntroHandle>(null);
  const namesRef = useRef<HTMLHeadingElement>(null);
  const sky = useRef<SkyHandle>(null);

  // Detrás de la llegada nada se mueve: el cielo despierta al entrar.
  const [entered, setEntered] = useState(false);
  usePreloadClock(level);
  useConstelacionMotion(rootRef, entered ? level : 'minimo', [locale, data]);

  const onEnter = (withSound: boolean) => {
    setEntered(true);
    sound.setEnabled(withSound);
    if (level !== 'minimo' && withSound) sound.playCue('whoosh');
    // El permiso del sensor (iPhone) solo se puede pedir dentro de un toque.
    if (level === 'cine' && !lite) void requestTiltPermission();
  };

  const replay = () => {
    window.scrollTo(0, 0);
    intro.current?.replay();
  };

  const fontFrom = useCallback(() => namesRef.current, []);
  const onLight = useCallback(
    (clientX: number, clientY: number) => sky.current?.light(clientX, clientY),
    [],
  );

  const initials = initialsOf(view);
  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);
  const place = view.text(data.place);
  const dateLine = eventDateLine(view, data, t);
  const lines = nameLines(view).flatMap((line, index) =>
    wrapLine(index > 0 ? `${t('common.and')} ${line}` : line),
  );
  const people = [
    ['parents', data.parents],
    ['godparents', data.godparents],
  ] as const;

  return (
    <>
      <Sky ref={sky} lite={lite} awake={entered} />
      <StarCurtain ref={curtainRef} initials={initials} />

      <Intro
        ref={intro}
        className="co-intro"
        sound
        duration={5.6}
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
              <p className="co-gate__guest">
                <span className="co-label">{t('gate.for')}</span>
                <strong>{guest.name}</strong>
              </p>
            ) : null}
            <Names view={view} and={t('common.and')} as="p" className="co-gate__names" />
            <p className="co-gate__date">{dateLine}</p>
            <p className="co-label co-gate__hint">{t('gate.hint')}</p>
          </>
        }
        onEnter={onEnter}
      >
        {({ phase, level: introLevel }) => (
          <>
            <div className="co-intro__stars" />
            {phase === 'opening' ? (
              <Opening lines={lines} fontFrom={fontFrom} level={introLevel} />
            ) : null}
          </>
        )}
      </Intro>

      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playCurtain}
        label={t('common.controls')}
      >
        <SoundToggle
          className="co-pill co-pill--icon"
          labels={{
            label: kit('sound.label'),
            mute: kit('sound.mute'),
            unmute: kit('sound.unmute'),
          }}
        />
      </Controls>

      <main className="co-main">
        <header className="co-hero" data-section="hero">
          <Atlas className="co-hero__atlas" />
          <div className="co-hero__text" data-co-drift="-22">
            <p className="co-label">{tagline}</p>
            <Names ref={namesRef} view={view} and={t('common.and')} />
            <p className="co-hero__date">{dateLine}</p>
            {place ? <p className="co-hero__place">{place}</p> : null}
          </div>
          <p className="co-hero__hint" aria-hidden="true">
            <span className="co-hero__tilt co-hero__tilt--touch">{t('hero.tiltTouch')}</span>
            <span className="co-hero__tilt co-hero__tilt--mouse">{t('hero.tiltMouse')}</span>
            <span className="co-hero__scroll">{t('hero.scroll')}</span>
          </p>
        </header>

        {guest || message ? (
          <section className="co-section co-letter" data-section="letter">
            {guest ? (
              <>
                <h2 className="co-letter__to" data-co-rise="">
                  {t('invitation.greeting', { name: guest.name })}
                </h2>
                <p className="co-label" data-co-rise="">
                  {t.plural('invitation.invite', guest.passes)}
                </p>
              </>
            ) : null}
            {message ? (
              <p className="co-text co-text--lead" data-co-rise="">
                {message}
              </p>
            ) : null}
            {guest?.note ? (
              <p className="co-letter__note" data-co-rise="">
                {guest.note}
              </p>
            ) : null}
            {people.map(([kind, list]) =>
              list.length > 0 ? (
                <div key={kind} className="co-people" data-co-rise="">
                  <p className="co-label">{t(`people.${kind}`)}</p>
                  <ul>
                    {list.map((person, index) => (
                      <li key={index}>
                        {person.name}
                        {view.text(person.role) ? <span>{view.text(person.role)}</span> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
          </section>
        ) : null}

        {data.sections.countdown.enabled ? (
          <Section id="countdown" className="co-countdown" label={t('countdown.title')}>
            <p className="co-label" data-co-rise="">
              {t('countdown.title')}
            </p>
            <Countdown view={view} t={t} />
          </Section>
        ) : null}

        {data.venues.length > 0 ? (
          <Section
            id="venues"
            order={0}
            title={view.text(data.sections.venues.heading) || t('venues.title')}
            lead={view.text(data.sections.venues.note)}
          >
            <VenueList data={data} view={view} t={t} />
          </Section>
        ) : null}

        {data.rsvp.enabled && rsvp ? (
          <Rsvp
            data={data}
            view={view}
            t={t}
            locale={locale}
            mode={mode}
            guest={guest}
            rsvp={rsvp}
            initials={initials}
            onLight={onLight}
          />
        ) : null}

        {links.site || links.album ? (
          <nav className="co-section co-more" aria-label={t('invitation.linksTitle')}>
            <p className="co-label" data-co-rise="">
              {t('invitation.linksTitle')}
            </p>
            <div className="co-more__links" data-co-rise="">
              {links.site ? (
                <a className="co-button" href={links.site} onClick={followLink}>
                  {t('invitation.siteLink')}
                </a>
              ) : null}
              {links.album ? (
                <a className="co-button co-button--ghost" href={links.album} onClick={followLink}>
                  {t('invitation.albumLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>

      <footer className="co-landing">
        <Horizon />
        <div className="co-landing__foot">
          {level === 'minimo' ? null : (
            <button type="button" className="co-link" onClick={replay}>
              {kit('intro.replay')}
            </button>
          )}
          {branding ? (
            <a className="co-brand" href={branding.href} target="_top">
              {branding.label}
            </a>
          ) : null}
        </div>
      </footer>
    </>
  );
}
