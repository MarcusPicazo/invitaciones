'use client';

import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';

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

import { BigWord } from '../_runtime/motion-kit/BigWord';
import { Pinned } from '../_runtime/motion-kit/Pinned';

import { CONFIRM_BRANCH, Veil } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useJardinMotion } from './motion';
import {
  ARMED,
  bigDate,
  Chapter,
  Controls,
  CountScene,
  eventDateLine,
  Fireflies,
  Guide,
  HeroScene,
  LeafCurtain,
  Lit,
  Names,
  PathScene,
  sequence,
  StringLights,
  useFlies,
  useLeafCurtain,
  Written,
  type Tone,
} from './shared';

import './theme.css';

/** La luciérnaga guía, capítulo por capítulo (ver `GUION.md`). */
const GUIDE = {
  hero: { x: 70, y: 30, scale: 1, color: 'var(--jn-glow)' },
  letter: { x: 14, y: 22, scale: 0.7 },
  countdown: { x: 50, y: 16, scale: 1.6 },
  venues: { x: 84, y: 34, scale: 0.9, color: 'var(--jn-gold)' },
  rsvp: { x: 90, y: 12, scale: 1.3, color: 'var(--jn-glow)' },
} as const;

/** Un mensaje más largo que esto no cabe en una pantalla fijada: va en flujo normal. */
const LETTER_PIN_LIMIT = 300;

/**
 * El nombre como va dentro del saludo. En inglés, un nombre que empieza con
 * artículo ("The Bennetts") lo lleva en minúscula a media frase: "To the Bennetts,".
 */
const greetingName = (name: string, locale: string) =>
  locale === 'en' ? name.replace(/^The(?=\s)/, 'the') : name;

/** Arranque y final suaves para la apertura (las ramas pesan; la luciérnaga no corre). */
const glide = (t: number) => t * t * (3 - 2 * t);

/**
 * Pieza 1 · invitación personal de Jardín Nocturno.
 *
 * Apertura: dos ramas cierran el paso; al entrar se apartan y una luciérnaga
 * escribe los nombres. Después, cinco escenas (ver `GUION.md`): las ramas se
 * abren hasta la fecha, la luciérnaga escribe la carta, la cuenta regresiva, el
 * camino hacia la luz y el claro donde se confirma. Solo el camino y el claro
 * llegan con cartel; la carta y la cuenta entran directo.
 */
export default function Invitation(incoming: PieceProps) {
  // Ver `useDeferredValue` en `EventSite.tsx`: los cambios que manda la plataforma
  // (el nivel de movimiento del dispositivo) se pintan por tandas, sin bloquear.
  const props = useDeferredValue(incoming);
  const motion = motionFromProps(props);
  const rootRef = useRef<HTMLDivElement>(null);
  // Detrás de la llegada nada se mueve: el jardín despierta al entrar.
  const [entered, setEntered] = useState(false);
  const onEntered = useCallback(() => setEntered(true), []);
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
          <Fireflies lite={props.lite} hold={!entered}>
            <InvitationBody {...props} rootRef={rootRef} entered={entered} onEntered={onEntered} />
          </Fireflies>
        </SoundProvider>
      </MotionLevelProvider>
    </PieceRoot>
  );
}

interface BodyProps extends PieceProps {
  rootRef: RefObject<HTMLDivElement | null>;
  entered: boolean;
  onEntered: () => void;
}

const InvitationBody = memo(function InvitationBody(props: BodyProps) {
  const { data, locale, guest, rsvp, links, branding, lite, onLocaleChange, rootRef } = props;
  const { entered, onEntered } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const form = useRsvpForm(guest, rsvp);
  const sound = useSound();
  const flies = useFlies();
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useLeafCurtain();
  const ids = useId();

  const intro = useRef<IntroHandle>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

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
    onEntered();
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

  // Al confirmar: las luciérnagas salen de la respuesta y suena la campanita.
  const wasDone = useRef(form.status === 'done');
  useEffect(() => {
    const isDone = form.status === 'done';
    if (isDone && !wasDone.current) {
      const box = doneRef.current?.getBoundingClientRect();
      if (box) flies.burst(box.left + box.width / 2, box.top + box.height / 3);
      sound.playCue('chime');
    }
    wasDone.current = isDone;
  }, [form.status, sound, flies]);

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);
  const dateLine = eventDateLine(view, data, t);
  const hasRsvp = data.rsvp.enabled && !!rsvp;
  const hasLinks = !!(links.site || links.album);

  const letter = (tone: Tone): ReactNode => (
    <Chapter
      id="letter"
      tone={tone}
      className="jn-letter"
      label={t('invitation.letter')}
      edges={[{ art: 'olive', corner: 'tr', layer: 4 }]}
    >
      <Pinned
        as="div"
        className="jn-letter__pin"
        length={1.2}
        marks={ARMED}
        level={message.length > LETTER_PIN_LIMIT ? 'minimo' : undefined}
      >
        <div className="jn-letter__page">
          {guest ? (
            <>
              <h2 className="jn-letter__to">
                <Written>
                  {t('invitation.greeting', { name: greetingName(guest.name, locale) })}
                </Written>
              </h2>
              <p className="jn-letter__passes">{t.plural('invitation.invite', guest.passes)}</p>
            </>
          ) : null}
          {message ? (
            <p className="jn-letter__message">
              <Lit text={message} />
            </p>
          ) : null}
          {guest?.note ? <p className="jn-letter__note">{guest.note}</p> : null}
        </div>
      </Pinned>
    </Chapter>
  );

  const clearing = (tone: Tone): ReactNode => (
    <Chapter id="rsvp" tone={tone} className="jn-rsvp" label={t('rsvp.title')}>
      <div className="jn-clearing" aria-hidden="true" />
      {hasRsvp ? (
        <>
          <Pinned as="div" length={1} marks={ARMED} className="jn-ask">
            <StringLights bulbs={13} />
            <BigWord
              as="h2"
              text={t('rsvp.word')}
              flourish={t('rsvp.tail')}
              label={t('rsvp.title')}
              weight={[300, 600]}
              className="jn-bigword"
            />
            {data.rsvp.deadline && form.status !== 'done' ? (
              <p className="jn-label jn-ask__deadline">
                {t('rsvp.deadline', {
                  date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
                })}
              </p>
            ) : null}
          </Pinned>

          <div className="jn-reply">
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
                <div className="jn-choice" role="group" aria-label={t('rsvp.title')}>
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
        </>
      ) : (
        <StringLights bulbs={13} />
      )}

      {hasLinks ? (
        <nav className="jn-more" aria-label={t('invitation.linksTitle')}>
          <p className="jn-more__line" data-rise="">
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
    </Chapter>
  );

  return (
    <>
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
        <Guide states={GUIDE} />
        <HeroScene
          view={view}
          data={data}
          t={t}
          lite={lite}
          tagline={tagline}
          big={bigDate(view, data, t, dateLine)}
          dateLine={dateLine}
          namesRef={namesRef}
          hint={t('hero.scroll')}
        />
        {sequence([
          // La carta y la cuenta entran sin cartel: el saludo y la cifra son su entrada.
          guest || message ? { id: 'letter', render: letter } : null,
          data.sections.countdown.enabled
            ? {
                id: 'countdown',
                render: (tone) => <CountScene view={view} t={t} tone={tone} />,
              }
            : null,
          data.venues.length > 0
            ? {
                id: 'venues',
                card: view.text(data.sections.venues.heading) || t('venues.title'),
                render: (tone) => <PathScene data={data} view={view} t={t} tone={tone} />,
              }
            : null,
          { id: 'rsvp', render: clearing, tone: 'ember', card: t('closing.card') },
        ])}
      </main>
    </>
  );
});
