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
import { Particles, type ParticlesHandle } from '../_runtime/motion-kit/Particles';
import type { ShapeSample } from '../_runtime/motion-kit/particles.logic';
import { SoundProvider, SoundToggle, useSound } from '../_runtime/motion-kit/Sound';

import { Bloom, Monogram } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Rsvp } from './Rsvp';
import {
  Countdown,
  Footer,
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  PetalAir,
  SectionHead,
  Shower,
  useKitMotion,
  usePetalosMotion,
  VenueList,
  type PetalAirHandle,
} from './shared';

import './theme.css';
import './invitation.css';

/** Tonos de los pétalos de la apertura: los de la flor, del más claro al más vivo. */
const OPENING_COLORS = ['var(--pt-petal-1)', 'var(--pt-petal-2)', 'var(--pt-petal-3)'] as const;
/** Avance de la apertura en el que los pétalos se juntan y en el que se sueltan. */
const GATHER_AT = 0.04;
const RELEASE_AT = 0.62;

/**
 * Pieza 1: invitación personal de Pétalos.
 *
 * Llega con el monograma y el nombre del invitado. Al entrar (con o sin
 * sonido) los pétalos que caen se juntan para formar el monograma y luego se
 * dispersan; detrás, la flor de la portada se abre. Los pétalos siguen cayendo
 * sobre la invitación y se apartan del dedo. Al confirmar asistencia, llueven.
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
  const { data, locale, guest, rsvp, links, branding, mode, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const realLevel = motionFromProps(props).level;
  const view = createEventView(data, locale);
  const sound = useSound();
  const rootRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<IntroHandle>(null);
  const openingRef = useRef<ParticlesHandle>(null);
  const airRef = useRef<PetalAirHandle>(null);
  /** Monograma muestreado en puntos y en qué paso va la apertura. */
  const shapeRef = useRef<ShapeSample | null>(null);
  const stepRef = useRef<'wait' | 'gathered' | 'released'>('wait');
  const preview = mode === 'preview';
  // Detrás de la llegada nada se mueve: la flor se abre al entrar.
  const [bloomed, setBloomed] = useState(false);
  const [shower, setShower] = useState(0);
  const initials = initialsOf(view);
  const monogram = initials.join(` ${t('common.and')} `);

  usePetalosMotion(rootRef, bloomed ? level : 'minimo', [locale]);

  /** Prepara el monograma en puntos (trabajo pesado: se pide solo al entrar). */
  const prepareShape = async () => {
    shapeRef.current = null;
    stepRef.current = 'wait';
    const root = rootRef.current;
    if (!root || !monogram) return;
    const style = window.getComputedStyle(root);
    const family = style.getPropertyValue('--pt-font-names').trim() || 'serif';
    const italic = style.getPropertyValue('--pt-names-style').trim() === 'italic';
    const [{ sampleShape }] = await Promise.all([
      import('../_runtime/motion-kit/particles.shape'),
      // La fuente debe estar lista para dibujarla; si tarda, se usa la de respaldo.
      Promise.race([
        document.fonts?.load(`${italic ? 'italic ' : ''}500 64px ${family}`, monogram),
        new Promise((resolve) => window.setTimeout(resolve, 900)),
      ]).catch(() => undefined),
    ]);
    shapeRef.current = sampleShape(
      {
        text: monogram,
        fontFamily: family,
        fontWeight: 500,
        fontStyle: italic ? 'italic' : 'normal',
      },
      2600,
    );
  };

  const onProgress = (progress: number) => {
    if (stepRef.current === 'wait' && progress >= GATHER_AT && shapeRef.current) {
      stepRef.current = 'gathered';
      // En pantallas anchas el monograma no crece más: disperso deja de leerse.
      const fit = Math.min(0.86, 560 / Math.max(window.innerWidth, 1));
      openingRef.current?.formShape(shapeRef.current, { x: 0.5, y: 0.45, fit });
    }
    if (stepRef.current !== 'released' && progress >= RELEASE_AT) {
      stepRef.current = 'released';
      openingRef.current?.formShape(null);
      setBloomed(true);
    }
  };

  const replay = () => {
    if (introRef.current?.replay()) {
      window.scrollTo(0, 0);
      setBloomed(false);
      sound.playCue('whoosh');
      void prepareShape();
    }
  };

  // En el Estudio la apertura corre sola cada vez que se monta la pieza.
  const prepare = useRef(prepareShape);
  useEffect(() => {
    prepare.current = prepareShape;
  });
  const autoplayed = useRef(false);
  useEffect(() => {
    if (!preview || autoplayed.current) return;
    if (level === 'minimo') {
      // Todavía sin despertar: espera. Sin apertura (nivel mínimo de verdad): la flor se ve abierta.
      if (realLevel !== 'minimo') return;
      const timer = window.setTimeout(() => setBloomed(true), 0);
      return () => window.clearTimeout(timer);
    }
    autoplayed.current = true;
    if (introRef.current?.replay()) void prepare.current();
  }, [preview, level, realLevel]);

  const celebrate = (clientX: number, clientY: number, attending: boolean) => {
    if (!attending || level === 'minimo') return;
    airRef.current?.burst(clientX, clientY);
    setShower((count) => count + 1);
  };

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);
  const longDate = view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const place = view.text(data.place);
  const alive = bloomed && !lite && level !== 'minimo';
  // El lienzo lee los colores al montarse: con otra paleta, se monta de nuevo.
  const paletteKey = `${data.appearance.palette ?? ''}|${data.appearance.customAccent ?? ''}`;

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
      data-bloomed={bloomed ? '' : undefined}
    >
      <Intro
        ref={introRef}
        className="pt-intro"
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
            <p className="pt-label">{guest ? t('gate.for') : tagline}</p>
            <p className="pt-gate-guest">{guest ? guest.name : view.title}</p>
            <p className="pt-gate-from">
              {guest ? `${view.title} · ` : null}
              {view.date({ day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
          </>
        }
        onEnter={(withSound) => {
          sound.setEnabled(withSound);
          if (level === 'minimo') return;
          if (withSound) sound.playCue('whoosh');
          void prepareShape();
        }}
        onProgress={onProgress}
        onDone={() => setBloomed(true)}
      >
        {({ phase }) =>
          phase === 'opening' ? (
            <div className="pt-opening">
              {lite ? (
                // Sin lienzo (modo ligero), el monograma aparece y se va con un fundido.
                <p className="pt-opening-mono" aria-hidden="true">
                  {monogram}
                </p>
              ) : (
                <Particles
                  key={paletteKey}
                  ref={openingRef}
                  kind="petals"
                  count={220}
                  colors={OPENING_COLORS}
                />
              )}
            </div>
          ) : null
        }
      </Intro>

      <div className="pt-top">
        <MotionSwitch locale={locale} />
        <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
      </div>
      <SoundToggle
        className="pt-float"
        labels={{ label: kit('sound.label'), mute: kit('sound.mute'), unmute: kit('sound.unmute') }}
      />
      {alive ? <PetalAir key={paletteKey} ref={airRef} /> : null}
      {shower > 0 ? (
        <Shower key={shower} count={level === 'cine' ? 36 : 14} onEnd={() => setShower(0)} />
      ) : null}

      <main>
        <header className="pt-hero">
          <div className="pt-hero-text">
            <p className="pt-label">{tagline}</p>
            <Names view={view} t={t} />
            <p className="pt-hero-date">
              {longDate}
              {' · '}
              {view.time(data.time)}
            </p>
            {place ? <p className="pt-hero-place">{place}</p> : null}
          </div>
          <div className="pt-hero-bloom">
            <Bloom />
          </div>
          <p className="pt-scroll" aria-hidden="true">
            {t('common.touch')}
          </p>
        </header>

        <section className="pt-section pt-letter">
          {guest ? (
            <h2 className="pt-greeting" data-pt-rise="">
              {t('invitation.greeting', { name: guest.name })}
            </h2>
          ) : null}
          {message ? (
            <p className="pt-message" data-pt-rise="">
              {message}
            </p>
          ) : null}
          {guest ? (
            <p className="pt-seats" data-pt-rise="">
              {t.plural('invitation.invite', guest.passes)}
            </p>
          ) : null}
          {guest?.note ? (
            <p className="pt-note" data-pt-rise="">
              <span className="pt-label">{t('invitation.note')}</span>
              {guest.note}
            </p>
          ) : null}
          {data.parents.length > 0 ? (
            <div className="pt-parents" data-pt-rise="">
              <p className="pt-label">{t('invitation.parents')}</p>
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
          <section className="pt-section pt-day" data-tone="blush">
            <SectionHead title={t('invitation.when')} />
            <p className="pt-day-date" data-pt-rise="">
              {longDate}
            </p>
            {data.sections.countdown.enabled ? <Countdown view={view} t={t} /> : null}
            {data.venues.length > 0 ? <VenueList data={data} view={view} t={t} /> : null}
          </section>
        ) : null}

        {data.rsvp.enabled && rsvp ? (
          <Rsvp data={data} view={view} t={t} guest={guest} rsvp={rsvp} onCelebrate={celebrate} />
        ) : null}

        {links.site ? (
          <section className="pt-section pt-more">
            <p className="pt-more-title" data-pt-rise="">
              {t('invitation.siteTitle')}
            </p>
            <a className="pt-button" href={links.site}>
              {t('invitation.siteLink')}
            </a>
          </section>
        ) : null}
      </main>

      <Footer branding={branding}>
        <Monogram initials={initials} />
        {level === 'minimo' ? null : (
          <button type="button" className="pt-link" onClick={replay}>
            {t('invitation.replay')}
          </button>
        )}
      </Footer>
    </PieceRoot>
  );
}
