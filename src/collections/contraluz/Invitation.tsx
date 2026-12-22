'use client';

import { useId, useRef } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { Chars, PieceRoot, useMotion, useRsvpForm } from '../_runtime';

import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Countdown, LanguageButton, Venues } from './shared';

import './theme.css';

/**
 * Pieza 1: invitación personal.
 *
 * Recibe `PieceProps` y pinta. No lee la base de datos ni llama servicios.
 * Todo lo visible sale de `data` (el evento), de `guest` (el invitado) o de los
 * textos de la colección (`t`).
 */
export default function Invitation(props: PieceProps) {
  const { data, locale, guest, rsvp, links, branding, reducedMotion, onLocaleChange } = props;
  const t = getTranslator(locale);
  const view = createEventView(data, locale);
  const form = useRsvpForm(guest, rsvp);
  const rootRef = useRef<HTMLDivElement>(null);
  const ids = useId();

  // Movimiento con scroll: GSAP se carga después del primer pintado y solo si
  // el invitado no pidió movimiento reducido. Se rehace al cambiar de idioma.
  useMotion(
    rootRef,
    !reducedMotion,
    ({ gsap, root }) => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]', root).forEach((element) => {
        gsap.from(element, {
          y: 32,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 85%' },
        });
      });
    },
    [locale],
  );

  const tagline = view.text(data.invitation.tagline) || t(`types.${data.type}`);
  const message = view.text(data.invitation.message);

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="invitation"
      context={props}
      defaultPalette={manifest.defaultPalette}
      className={fontClassName}
    >
      <LanguageButton data={data} locale={locale} t={t} onLocaleChange={onLocaleChange} />

      <main>
        <header className="ctz-hero">
          <p className="ctz-label">{tagline}</p>
          <h1 className="ctz-title">
            <Chars text={view.title} />
          </h1>
          <p className="ctz-date">
            {view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            {' · '}
            {view.time(data.time)}
          </p>
          {view.text(data.place) ? <p className="ctz-place">{view.text(data.place)}</p> : null}
        </header>

        {guest ? (
          <section className="ctz-section ctz-guest" data-reveal="">
            <h2>{t('invitation.greeting', { name: guest.name })}</h2>
            <p>{t.plural('invitation.invite', guest.passes)}</p>
            {guest.note ? <p className="ctz-note">{guest.note}</p> : null}
            {message ? <p>{message}</p> : null}
          </section>
        ) : message ? (
          <section className="ctz-section" data-reveal="">
            <p>{message}</p>
          </section>
        ) : null}

        {data.sections.countdown.enabled ? (
          <section className="ctz-section" data-reveal="">
            <h2>{t('countdown.title')}</h2>
            <Countdown view={view} t={t} />
          </section>
        ) : null}

        <div data-reveal="">
          <Venues data={data} view={view} t={t} />
        </div>

        {data.rsvp.enabled && rsvp ? (
          <section className="ctz-section ctz-rsvp" aria-labelledby={`${ids}-rsvp`}>
            <h2 id={`${ids}-rsvp`}>{t('rsvp.title')}</h2>
            {data.rsvp.deadline ? (
              <p className="ctz-label">
                {t('rsvp.deadline', {
                  date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
                })}
              </p>
            ) : null}

            {form.status === 'done' && form.saved ? (
              <div role="status">
                <p className="ctz-done">
                  {form.saved.attending
                    ? t.plural('rsvp.doneYes', form.saved.passes)
                    : t('rsvp.doneNo')}
                </p>
                {form.closed ? null : (
                  <button type="button" className="ctz-link" onClick={form.edit}>
                    {t('rsvp.edit')}
                  </button>
                )}
              </div>
            ) : form.closed ? (
              <p>{t('rsvp.closed')}</p>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void form.submit();
                }}
              >
                <div className="ctz-choice" role="group" aria-labelledby={`${ids}-rsvp`}>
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
                  <div className="ctz-stepper" role="group" aria-labelledby={`${ids}-passes`}>
                    <span id={`${ids}-passes`}>{t('rsvp.passes')}</span>
                    <button
                      type="button"
                      aria-label={t('rsvp.fewer')}
                      disabled={form.passes <= 1}
                      onClick={() => form.setPasses(form.passes - 1)}
                    >
                      −
                    </button>
                    <output aria-live="polite">{form.passes}</output>
                    <button
                      type="button"
                      aria-label={t('rsvp.more')}
                      disabled={form.passes >= form.maxPasses}
                      onClick={() => form.setPasses(form.passes + 1)}
                    >
                      +
                    </button>
                  </div>
                ) : null}

                {form.attending && data.rsvp.askDiet ? (
                  <label className="ctz-field">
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
                  <label className="ctz-field">
                    <span>{t('rsvp.message')}</span>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={form.message}
                      onChange={(event) => form.setMessage(event.target.value)}
                    />
                  </label>
                ) : null}

                <button type="submit" className="ctz-button" disabled={!form.canSubmit}>
                  {form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}
                </button>
                {form.status === 'error' ? <p role="alert">{t('rsvp.error')}</p> : null}
              </form>
            )}
          </section>
        ) : null}

        {links.site ? (
          <p className="ctz-section">
            <a className="ctz-button" href={links.site}>
              {t('invitation.siteLink')}
            </a>
          </p>
        ) : null}
      </main>

      {branding ? (
        <footer className="ctz-footer">
          <a href={branding.href}>{branding.label}</a>
        </footer>
      ) : null}
    </PieceRoot>
  );
}
