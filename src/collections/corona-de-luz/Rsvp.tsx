'use client';

import { useEffect, useId, useRef } from 'react';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, RsvpContext } from '../_contract/types';
import { useRsvpForm } from '../_runtime';
import { useSound } from '../_runtime/motion-kit/Sound';

import { CrownStill, Glint } from './art';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  /** Rótulo del campo de mensaje: cambia con el festejo. */
  messageLabel: string;
  /** Al confirmar: de dónde sale la ráfaga de destellos (centro de la tarjeta). */
  onConfirmed: (clientX: number, clientY: number) => void;
}

/**
 * Confirmación de asistencia. El formulario lo lleva `useRsvpForm` (funciona
 * sin animaciones); al confirmar, la tarjeta enciende una corona pequeña,
 * salen destellos y suena la campanita (solo si se entró con sonido).
 */
export function Rsvp({ data, view, t, guest, rsvp, messageLabel, onConfirmed }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const { playCue } = useSound();
  const ids = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const wasSending = useRef(false);

  useEffect(() => {
    if (form.status === 'done' && wasSending.current) {
      const box = cardRef.current?.getBoundingClientRect();
      if (box) onConfirmed(box.left + box.width / 2, box.top + box.height / 3);
      playCue('chime');
    }
    wasSending.current = form.status === 'sending';
  }, [form.status, onConfirmed, playCue]);

  const done = form.status === 'done' && form.saved;

  return (
    <section className="cdl-section cdl-rsvp" data-section="rsvp" aria-labelledby={`${ids}-rsvp`}>
      <div ref={cardRef} className="cdl-card cdl-rsvp__card" data-rise="">
        <Glint />
        <h2 id={`${ids}-rsvp`} className="cdl-title cdl-title--card">
          {t('rsvp.title')}
        </h2>
        {data.rsvp.deadline && !done ? (
          <p className="cdl-label">
            {t('rsvp.deadline', {
              date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
            })}
          </p>
        ) : null}

        {done && form.saved ? (
          <div className="cdl-done" role="status">
            <CrownStill className="cdl-done__crown" />
            {form.saved.attending ? <p className="cdl-done__title">{t('rsvp.doneTitle')}</p> : null}
            <p className="cdl-text">
              {form.saved.attending
                ? t.plural('rsvp.doneYes', form.saved.passes)
                : t('rsvp.doneNo')}
            </p>
            {form.closed ? null : (
              <button type="button" className="cdl-link" onClick={form.edit}>
                {t('rsvp.edit')}
              </button>
            )}
          </div>
        ) : form.closed ? (
          <p className="cdl-text">{t('rsvp.closed')}</p>
        ) : (
          <form
            className="cdl-form"
            onSubmit={(event) => {
              event.preventDefault();
              void form.submit();
            }}
          >
            <div className="cdl-choice" role="group" aria-labelledby={`${ids}-rsvp`}>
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
              <div className="cdl-stepper" role="group" aria-labelledby={`${ids}-passes`}>
                <span id={`${ids}-passes`}>{t('rsvp.passes')}</span>
                <div className="cdl-stepper__row">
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
              <label className="cdl-field">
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
              <label className="cdl-field">
                <span>{messageLabel}</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.message}
                  onChange={(event) => form.setMessage(event.target.value)}
                />
              </label>
            ) : null}

            <button type="submit" className="cdl-button" disabled={!form.canSubmit}>
              {form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}
            </button>
            {form.status === 'error' ? (
              <p className="cdl-form__error" role="alert">
                {t('rsvp.error')}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
