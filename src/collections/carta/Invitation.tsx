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

import { Flourish, Postmark, Seal, Stamp } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { loadMorph, morphWax } from './morph';
import { Rsvp } from './Rsvp';
import {
  Countdown,
  Footer,
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  numericDate,
  PageHead,
  useCartaMotion,
  VenueList,
} from './shared';
import { WAX_DROP, WAX_SEAL } from './wax';

import './theme.css';
import './invitation.css';

/** Tramos de la apertura (avance de 0 a 1): cuándo pasa cada cosa. */
const SEAL_FORMS = [0.02, 0.2] as const;
const SEAL_BREAKS = [0.27, 0.4] as const;
const TOP_OPENS = [0.37, 0.68] as const;
const BOTTOM_OPENS = [0.55, 0.88] as const;
const LETTER_LANDS = [0.86, 1] as const;

/**
 * Pieza 1: invitación personal de Carta.
 *
 * Llega como un sobre con el nombre del invitado. Al entrar (con o sin sonido)
 * aparece la carta doblada en tres: el lacre toma forma (MorphSVG), el sello se
 * rompe y los pliegues se abren uno por uno. Debajo queda la carta desplegada:
 * el saludo, el día, los lugares y la respuesta, que se sella con lacre.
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
  const foldRef = useRef<HTMLDivElement>(null);
  const waxRef = useRef<SVGPathElement>(null);
  const stopMorph = useRef<(() => void) | undefined>(undefined);
  const lastProgress = useRef(0);
  // En el Estudio no hay llegada: la pieza se ve de inmediato y la carta se
  // despliega sola cada vez que se monta ("Ver apertura otra vez").
  const preview = mode === 'preview';
  const [stage, setStage] = useState<'sealed' | 'opening' | 'open'>(preview ? 'open' : 'sealed');
  const [runs, setRuns] = useState(0);
  const opened = stage !== 'sealed';
  const initials = initialsOf(view);

  useCartaMotion(rootRef, level, [locale, opened], { turn: false });

  // MorphSVG se pide al primer gesto del invitado: para cuando toca "Entrar"
  // ya está listo, y quien solo mira el sobre no descarga nada.
  useEffect(() => {
    if (level === 'minimo' || opened) return;
    const warm = () => void loadMorph();
    const options = { once: true, passive: true } as const;
    window.addEventListener('pointerdown', warm, options);
    window.addEventListener('keydown', warm, options);
    return () => {
      window.removeEventListener('pointerdown', warm);
      window.removeEventListener('keydown', warm);
    };
  }, [level, opened]);

  useEffect(() => () => stopMorph.current?.(), []);

  const writeFold = (progress: number) => {
    const fold = foldRef.current;
    if (!fold) return;
    const set = (name: string, value: number) => fold.style.setProperty(name, value.toFixed(4));
    set('--ca-form', progressIn(progress, ...SEAL_FORMS));
    set('--ca-break', ease.expo(progressIn(progress, ...SEAL_BREAKS)));
    set('--ca-top', ease.quint(progressIn(progress, ...TOP_OPENS)));
    set('--ca-bot', ease.quint(progressIn(progress, ...BOTTOM_OPENS)));
    set('--ca-land', ease.quint(progressIn(progress, ...LETTER_LANDS)));
    // Los sonidos van con lo que se ve: el lacre que cruje y el papel que se abre.
    const crossed = (mark: number) => lastProgress.current < mark && progress >= mark;
    if (crossed(SEAL_BREAKS[0] + 0.02)) sound.playCue('pop');
    if (crossed(TOP_OPENS[0] + 0.04)) sound.playCue('whoosh');
    lastProgress.current = progress;
  };

  const startOpening = () => {
    lastProgress.current = 0;
    writeFold(0);
    stopMorph.current?.();
    // La gota de lacre cae y se asienta en el sello mientras aparece el monograma.
    stopMorph.current = morphWax(waxRef.current, WAX_DROP, WAX_SEAL, 0.95);
    setStage('opening');
    setRuns((count) => count + 1);
  };

  const replay = () => {
    if (introRef.current?.replay()) {
      // La carta doblada cubre la pantalla: debajo, la pieza vuelve a su inicio.
      window.scrollTo(0, 0);
      startOpening();
    }
  };

  useEffect(() => {
    if (preview && introRef.current?.replay()) startOpening();
    // Solo al montar en el Estudio.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview]);

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);
  const longDate = view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const place = view.text(data.place);
  const date = numericDate(view);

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
      data-letter={stage}
    >
      <Intro
        ref={introRef}
        className="ca-intro"
        sound
        duration={5.6}
        defaultOpen={!preview}
        labels={{
          label: kit('intro.label'),
          withSound: kit('intro.withSound'),
          withoutSound: kit('intro.withoutSound'),
          enter: kit('intro.enter'),
          skip: kit('intro.skip'),
        }}
        gate={
          <div className="ca-envelope">
            <div className="ca-envelope-post">
              <Postmark date={date} legend={t('gate.stamp')} />
              <Stamp initials={initials} />
            </div>
            <div className="ca-envelope-address">
              <p className="ca-label">{guest ? t('gate.for') : tagline}</p>
              <p className="ca-gate-guest">{guest ? guest.name : view.title}</p>
              <p className="ca-gate-from">
                {guest ? (
                  <>
                    <span className="ca-label">{t('gate.from')}</span> {view.title}
                  </>
                ) : (
                  longDate
                )}
              </p>
            </div>
            <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
          </div>
        }
        onEnter={(withSound) => {
          sound.setEnabled(withSound);
          startOpening();
        }}
        onDone={() => setStage('open')}
        onProgress={writeFold}
      >
        <div ref={foldRef} className="ca-fold">
          <div className="ca-fold-stack">
            <div className="ca-fold-panel ca-fold-mid">
              <div className="ca-fold-face">
                <Names view={view} t={t} as="p" decorative />
              </div>
              <span className="ca-fold-cast" />
            </div>
            <div className="ca-fold-panel ca-fold-bot">
              <div className="ca-fold-face ca-fold-front">
                <Flourish />
                <p className="ca-fold-date">{date}</p>
                {place ? <p className="ca-fold-place">{place}</p> : null}
              </div>
              <div className="ca-fold-face ca-fold-back" />
            </div>
            <div className="ca-fold-panel ca-fold-top">
              <div className="ca-fold-face ca-fold-front">
                <p className="ca-label">{tagline}</p>
              </div>
              <div className="ca-fold-face ca-fold-back" />
            </div>
            <Seal initials={initials} className="ca-fold-seal" waxRef={waxRef} />
          </div>
        </div>
      </Intro>

      <div className="ca-top">
        <MotionSwitch locale={locale} />
        <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
      </div>
      <SoundToggle
        className="ca-float"
        labels={{ label: kit('sound.label'), mute: kit('sound.mute'), unmute: kit('sound.unmute') }}
      />

      <main className="ca-paper">
        <header key={runs} className="ca-hero">
          <Postmark date={date} legend={t('gate.stamp')} className="ca-hero-postmark" />
          <p className="ca-label ca-hero-tag">{tagline}</p>
          <Names view={view} t={t} />
          <Flourish className="ca-hero-ink" />
          <div className="ca-hero-date">
            <p className="ca-date-long">{longDate}</p>
            <p className="ca-date-time">
              {view.time(data.time)}
              {place ? ` · ${place}` : null}
            </p>
          </div>
          <p className="ca-scroll" aria-hidden="true">
            {t('common.scroll')}
          </p>
        </header>

        {guest || message || data.parents.length > 0 ? (
          <section className="ca-section ca-letter">
            {guest ? (
              <h2 className="ca-greeting" data-ca-rise="">
                {t('invitation.greeting', { name: guest.name })}
              </h2>
            ) : null}
            {message ? (
              <p className="ca-message" data-ca-rise="">
                {message}
              </p>
            ) : null}
            {guest ? (
              <p className="ca-seats" data-ca-rise="">
                {t.plural('invitation.invite', guest.passes)}
              </p>
            ) : null}
            {guest?.note ? (
              <p className="ca-note" data-ca-rise="">
                <span className="ca-label">{t('invitation.note')}</span> {guest.note}
              </p>
            ) : null}
            {data.parents.length > 0 ? (
              <div className="ca-parents" data-ca-rise="">
                <p className="ca-label">{t('invitation.parents')}</p>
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
        ) : null}

        {data.sections.countdown.enabled || data.venues.length > 0 ? (
          <section className="ca-section ca-day">
            <PageHead title={t('invitation.when')} />
            <p className="ca-day-date" data-ca-rise="">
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
          <section className="ca-section ca-more">
            <p className="ca-more-title" data-ca-rise="">
              {t('invitation.siteTitle')}
            </p>
            <a className="ca-button" href={links.site}>
              {t('invitation.siteLink')}
            </a>
          </section>
        ) : null}

        <Footer branding={branding}>
          <Seal initials={initials} className="ca-footer-seal" />
          {level === 'minimo' ? null : (
            <button type="button" className="ca-link" onClick={replay}>
              {t('invitation.replay')}
            </button>
          )}
        </Footer>
      </main>
    </PieceRoot>
  );
}
