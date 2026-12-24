'use client';

import { useId } from 'react';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, RsvpContext } from '../_contract/types';
import { useRsvpForm } from '../_runtime';
import { ConfirmRitual } from '../_runtime/motion-kit/Confirm';
import { useSound } from '../_runtime/motion-kit/Sound';

import { Neon } from './art';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  /** Rótulo del campo de mensaje: cambia con el festejo. */
  messageLabel: string;
}

/**
 * Confirmación de asistencia de Neón Dulce: se confirma manteniendo presionado.
 *
 * El formulario lo lleva `useRsvpForm` (funciona sin animaciones). En lugar del
 * botón de enviar va el ritual `hold` de la biblioteca: un corazón de neón que
 * se llena mientras se mantiene el dedo, con su alternativa de un toque (y Enter
 * o espacio). Con movimiento mínimo es un botón normal.
 */
export function Rsvp({ data, view, t, guest, rsvp, messageLabel }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const { playCue } = useSound();
  const ids = useId();

  const done = form.status === 'done' && Boolean(form.saved);

  return (
    <section className="nd-section nd-rsvp" data-section="rsvp" aria-labelledby={`${ids}-rsvp`}>
      <div className="nd-card nd-rsvp__card" data-done={done ? '' : undefined} data-rise="">
        <h2 id={`${ids}-rsvp`} className="nd-title nd-title--card">
          {t('rsvp.title')}
        </h2>
        {data.rsvp.deadline && !done && !form.closed ? (
          <p className="nd-label">
            {t('rsvp.deadline', {
              date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
            })}
          </p>
        ) : null}

        {done && form.saved ? (
          <div className="nd-done" role="status">
            {form.saved.attending ? <p className="nd-done__title">{t('rsvp.doneTitle')}</p> : null}
            <p className="nd-text">
              {form.saved.attending
                ? t.plural('rsvp.doneYes', form.saved.passes)
                : t('rsvp.doneNo')}
            </p>
          </div>
        ) : form.closed ? (
          <p className="nd-text">{t('rsvp.closed')}</p>
        ) : (
          <form
            className="nd-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (form.canSubmit) void form.submit();
            }}
          >
            <div className="nd-choice" role="group" aria-labelledby={`${ids}-rsvp`}>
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
              <div className="nd-stepper" role="group" aria-labelledby={`${ids}-passes`}>
                <span id={`${ids}-passes`}>{t('rsvp.passes')}</span>
                <div className="nd-stepper__row">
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
              <label className="nd-field">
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
              <label className="nd-field">
                <span>{messageLabel}</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.message}
                  onChange={(event) => form.setMessage(event.target.value)}
                />
              </label>
            ) : null}
          </form>
        )}

        {form.closed && !done ? null : (
          <ConfirmRitual
            variant="hold"
            className="nd-hold"
            labels={{
              prompt:
                form.status === 'sending'
                  ? t('rsvp.sending')
                  : form.attending === null
                    ? t('rsvp.choose')
                    : t('rsvp.hold'),
              holding: t('rsvp.holding'),
              tap: t('rsvp.tap'),
              done: t('rsvp.confirmed'),
            }}
            disabled={!form.canSubmit}
            done={done}
            onConfirm={() => void form.submit()}
            onCue={playCue}
          >
            <Neon name="heart" className="nd-hold__heart" />
          </ConfirmRitual>
        )}

        {form.status === 'error' ? (
          <p className="nd-form__error" role="alert">
            {t('rsvp.error')}
          </p>
        ) : null}
        {done && !form.closed ? (
          <button type="button" className="nd-link" onClick={form.edit}>
            {t('rsvp.edit')}
          </button>
        ) : null}
      </div>
    </section>
  );
}
