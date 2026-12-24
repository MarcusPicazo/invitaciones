'use client';

import { useEffect, useId, useRef } from 'react';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, RsvpContext } from '../_contract/types';
import { useRsvpForm } from '../_runtime';
import { ConfirmRitual } from '../_runtime/motion-kit/Confirm';
import { useSound } from '../_runtime/motion-kit/Sound';

import { CapStill } from './art';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  /** Textos comunes de la biblioteca ("Mantén presionado para confirmar"). */
  kit: Translator;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  number?: string;
  /** Al confirmar que sí: de dónde sale el confeti (centro de la tarjeta). */
  onConfirmed: (clientX: number, clientY: number) => void;
}

/**
 * Confirmación de asistencia. El formulario lo lleva `useRsvpForm` (funciona
 * sin animaciones). Quien va, confirma manteniendo presionado el birrete (o
 * con un toque en "Confirmar con un toque", o con Enter); quien no puede, solo
 * envía. Al confirmar hay confeti y un sonido corto (solo si entró con sonido).
 */
export function Rsvp({ data, view, t, kit, guest, rsvp, number, onConfirmed }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const { playCue } = useSound();
  const ids = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const wasSending = useRef(false);

  useEffect(() => {
    if (form.status === 'done' && wasSending.current && form.saved?.attending) {
      const box = cardRef.current?.getBoundingClientRect();
      if (box) onConfirmed(box.left + box.width / 2, box.top + box.height / 2);
      playCue('chime');
    }
    wasSending.current = form.status === 'sending';
  }, [form.status, form.saved, onConfirmed, playCue]);

  const done = form.status === 'done' && form.saved;

  return (
    <section
      id="pr-rsvp"
      className="pr-section pr-rsvp"
      data-section="rsvp"
      aria-labelledby={`${ids}-rsvp`}
    >
      <header className="pr-section__head">
        {number ? (
          <p className="pr-section__no" aria-hidden="true">
            {number}
          </p>
        ) : null}
        <h2 id={`${ids}-rsvp`} className="pr-title" data-wipe="">
          {t('rsvp.title')}
        </h2>
        {data.rsvp.deadline && !done ? (
          <p className="pr-label">
            {t('rsvp.deadline', {
              date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
            })}
          </p>
        ) : null}
      </header>

      <div ref={cardRef} className="pr-card pr-rsvp__card" data-rise="">
        {done && form.saved ? (
          <div className="pr-done" role="status">
            <CapStill className="pr-done__cap" />
            {form.saved.attending ? <p className="pr-done__title">{t('rsvp.doneTitle')}</p> : null}
            <p className="pr-text">
              {form.saved.attending
                ? t.plural('rsvp.doneYes', form.saved.passes)
                : t('rsvp.doneNo')}
            </p>
            {form.closed ? null : (
              <button type="button" className="pr-link" onClick={form.edit}>
                {t('rsvp.edit')}
              </button>
            )}
          </div>
        ) : form.closed ? (
          <p className="pr-text">{t('rsvp.closed')}</p>
        ) : (
          <form
            className="pr-form"
            onSubmit={(event) => {
              event.preventDefault();
              void form.submit();
            }}
          >
            <div className="pr-choice" role="group" aria-labelledby={`${ids}-rsvp`}>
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
              <div className="pr-stepper" role="group" aria-labelledby={`${ids}-passes`}>
                <span id={`${ids}-passes`}>{t('rsvp.passes')}</span>
                <div className="pr-stepper__row">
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
              <label className="pr-field">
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
              <label className="pr-field">
                <span>{t('rsvp.message')}</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.message}
                  onChange={(event) => form.setMessage(event.target.value)}
                />
              </label>
            ) : null}

            {form.attending === false ? (
              <button type="submit" className="pr-button" disabled={!form.canSubmit}>
                {form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}
              </button>
            ) : (
              <ConfirmRitual
                variant="hold"
                className="pr-ritual"
                labels={{
                  prompt: kit('confirm.hold'),
                  holding: kit('confirm.holding'),
                  tap: form.status === 'sending' ? t('rsvp.sending') : kit('confirm.tap'),
                  done: kit('confirm.done'),
                }}
                disabled={!form.canSubmit}
                done={false}
                onConfirm={() => void form.submit()}
                onCue={playCue}
              >
                <CapStill />
              </ConfirmRitual>
            )}
            {form.status === 'error' ? (
              <p className="pr-form__error" role="alert">
                {t('rsvp.error')}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
