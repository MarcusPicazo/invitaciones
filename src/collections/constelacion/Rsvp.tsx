'use client';

import { useEffect, useId, useMemo, useRef, type CSSProperties } from 'react';

import type { Locale } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, PieceMode, RsvpContext } from '../_contract/types';
import { useRsvpForm } from '../_runtime';
import { ConfirmRitual } from '../_runtime/motion-kit/Confirm';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { useSound } from '../_runtime/motion-kit/Sound';

import { bayer, Binary, SPARK } from './art';
import { guestSky, hashText } from './stars';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  locale: Locale;
  mode: PieceMode;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  initials: string[];
  /** La estrella del invitado se encendió: punto de la ventana donde está. */
  onLight: (clientX: number, clientY: number) => void;
}

/**
 * Confirmación de asistencia de Constelación.
 *
 * Arriba está el cielo de la pareja: una carta celeste con una estrella por
 * invitado que ya dijo que sí (en la demo, estrellas de muestra con nombres
 * inventados) y el lugar que espera al invitado. El formulario lo lleva
 * `useRsvpForm`; en lugar del botón de enviar va el ritual `star` de la
 * biblioteca. Al confirmar, la estrella del invitado se enciende, se une a la
 * constelación con una línea y aparece en la lista.
 */
export function Rsvp({ data, view, t, locale, mode, guest, rsvp, initials, onLight }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const kit = getKitTranslator(locale);
  const { playCue } = useSound();
  const ids = useId();
  const mineRef = useRef<SVGGElement>(null);

  const done = form.status === 'done' && Boolean(form.saved);
  const lit = done && Boolean(form.saved?.attending);

  // Las estrellas de muestra solo existen fuera de un evento real.
  const samples = useMemo(
    () =>
      mode === 'live'
        ? []
        : t('sky.sampleNames')
            .split('|')
            .map((name) => name.trim())
            .filter(Boolean),
    [mode, t],
  );
  // La primera estrella es la pareja; la última, el lugar del invitado.
  const stars = useMemo(
    () => guestSky(samples.length + 2, hashText(view.title)),
    [samples.length, view.title],
  );
  const mine = stars[stars.length - 1];
  const anchor = mine?.link === undefined ? undefined : stars[mine.link];

  // Al encenderse en esta visita, el cielo de fondo lo celebra.
  const wasLit = useRef(lit);
  useEffect(() => {
    if (lit && !wasLit.current) {
      const box = mineRef.current?.getBoundingClientRect();
      if (box) onLight(box.left + box.width / 2, box.top + box.height / 2);
    }
    wasLit.current = lit;
  }, [lit, onLight]);

  return (
    <section
      className="co-section co-rsvp"
      data-section="rsvp"
      aria-labelledby={`${ids}-title`}
      data-lit={lit ? '' : undefined}
    >
      <header className="co-head">
        <h2 id={`${ids}-title`} className="co-title" data-co-rise="">
          {t('rsvp.title')}
        </h2>
        <p className="co-lede" data-co-rise="">
          {t('sky.lede')}
        </p>
        {data.rsvp.deadline && !done ? (
          <p className="co-label" data-co-rise="">
            {t('rsvp.deadline', {
              date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
            })}
          </p>
        ) : null}
      </header>

      <figure className="co-chart" data-co-rise="">
        <div className="co-chart__disc">
          <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <circle className="co-chart__ring" cx="50" cy="50" r="49" />
            <circle className="co-chart__ring co-chart__ring--dash" cx="50" cy="50" r="33" />
            <path className="co-chart__ring" d="M50 1v98M1 50h98" />
            {stars.slice(1, -1).map((star, index) => {
              const to = star.link === undefined ? undefined : stars[star.link];
              return (
                <g key={index}>
                  {to ? (
                    <path
                      className="co-chart__link"
                      d={`M${(to.x * 100).toFixed(1)} ${(to.y * 100).toFixed(1)}L${(star.x * 100).toFixed(1)} ${(star.y * 100).toFixed(1)}`}
                    />
                  ) : null}
                  <circle
                    className="co-chart__star"
                    cx={(star.x * 100).toFixed(1)}
                    cy={(star.y * 100).toFixed(1)}
                    r={(0.9 + star.size * 0.9).toFixed(2)}
                  />
                  <text
                    className="co-chart__letter"
                    x={(star.x * 100 + 3).toFixed(1)}
                    y={(star.y * 100 - 2.4).toFixed(1)}
                  >
                    {bayer(index + 1)}
                  </text>
                </g>
              );
            })}
            {mine ? (
              <g ref={mineRef} className="co-chart__mine">
                {anchor ? (
                  <path
                    className="co-chart__link co-chart__link--mine"
                    d={`M${(anchor.x * 100).toFixed(1)} ${(anchor.y * 100).toFixed(1)}L${(mine.x * 100).toFixed(1)} ${(mine.y * 100).toFixed(1)}`}
                  />
                ) : null}
                <circle
                  className="co-chart__place"
                  cx={(mine.x * 100).toFixed(1)}
                  cy={(mine.y * 100).toFixed(1)}
                  r="4.6"
                />
                <circle
                  className="co-chart__halo"
                  cx={(mine.x * 100).toFixed(1)}
                  cy={(mine.y * 100).toFixed(1)}
                  r="9"
                />
                <path
                  className="co-chart__spark"
                  d={SPARK}
                  transform={`translate(${(mine.x * 100 - 5.4).toFixed(1)} ${(mine.y * 100 - 5.4).toFixed(1)}) scale(.45)`}
                />
              </g>
            ) : null}
          </svg>
          {/* La pareja, en el centro del cielo. */}
          {stars[0] ? (
            <Binary
              initials={initials}
              className="co-chart__couple"
              style={
                { '--x': stars[0].x.toFixed(3), '--y': stars[0].y.toFixed(3) } as CSSProperties
              }
            />
          ) : null}
        </div>
        <figcaption>
          <ul className="co-chart__names">
            {samples.map((name, index) => (
              <li key={index}>
                <span aria-hidden="true">{bayer(index + 1)}</span> {name}
              </li>
            ))}
            {guest ? (
              <li className="co-chart__me" data-lit={lit ? '' : undefined}>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d={SPARK} />
                </svg>{' '}
                {guest.name}
                <span className="co-chart__state">
                  {' '}
                  · {lit ? t('sky.yours') : t('sky.waiting')}
                </span>
              </li>
            ) : null}
          </ul>
          {samples.length > 0 ? <p className="co-note">{t('sky.sample')}</p> : null}
        </figcaption>
      </figure>

      <div className="co-card" data-co-rise="">
        {form.closed && !done ? (
          <p className="co-text">{t('rsvp.closed')}</p>
        ) : (
          <form
            className="co-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (form.canSubmit && !done) void form.submit();
            }}
          >
            {done ? null : (
              <>
                <div className="co-choice" role="group" aria-labelledby={`${ids}-title`}>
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
                  <div className="co-stepper" role="group" aria-labelledby={`${ids}-passes`}>
                    <span id={`${ids}-passes`}>{t('rsvp.passes')}</span>
                    <div>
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
                  <label className="co-field">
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
                  <label className="co-field">
                    <span>{t('rsvp.message')}</span>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={form.message}
                      onChange={(event) => form.setMessage(event.target.value)}
                    />
                  </label>
                ) : null}
              </>
            )}

            {/* Quien va, enciende su estrella; quien no puede, solo envía. */}
            {form.attending === false && !done ? (
              <button type="submit" className="co-button" disabled={!form.canSubmit}>
                {form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}
              </button>
            ) : done && !lit ? null : (
              <ConfirmRitual
                variant="star"
                className="co-ritual"
                labels={{
                  prompt: kit('confirm.star'),
                  tap: form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send'),
                  done: t('rsvp.doneTitle'),
                }}
                disabled={!form.canSubmit}
                done={lit}
                onConfirm={() => void form.submit()}
                onCue={playCue}
              />
            )}

            {form.status === 'error' ? (
              <p className="co-error" role="alert">
                {t('rsvp.error')}
              </p>
            ) : null}

            {done && form.saved ? (
              <div className="co-thanks" role="status">
                <p className="co-text">
                  {form.saved.attending
                    ? t.plural('rsvp.doneYes', form.saved.passes)
                    : t('rsvp.doneNo')}
                </p>
                {form.closed ? null : (
                  <button type="button" className="co-link" onClick={form.edit}>
                    {t('rsvp.edit')}
                  </button>
                )}
              </div>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
