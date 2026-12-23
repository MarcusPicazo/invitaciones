'use client';

import { useEffect, useId, useRef } from 'react';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, RsvpContext } from '../_contract/types';
import { useRsvpForm } from '../_runtime';
import { useSound } from '../_runtime/motion-kit/Sound';

import { Bloom } from './art';
import { SectionHead } from './shared';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  /** El invitado acaba de confirmar: la pieza suelta la lluvia de pétalos desde ese punto. */
  onCelebrate: (clientX: number, clientY: number, attending: boolean) => void;
}

/**
 * Confirmación de asistencia de Pétalos. El formulario lo lleva `useRsvpForm`
 * (funciona sin animaciones). Al enviarse la respuesta, la flor de la tarjeta
 * se abre y la pieza hace llover pétalos; el cue suena solo si el invitado
 * entró con sonido.
 */
export function Rsvp({ data, view, t, guest, rsvp, onCelebrate }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const { playCue } = useSound();
  const ids = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const wasSending = useRef(false);
  const celebrate = useRef(onCelebrate);
  useEffect(() => {
    celebrate.current = onCelebrate;
  }, [onCelebrate]);

  const attended = form.saved?.attending ?? false;
  useEffect(() => {
    if (form.status === 'done' && wasSending.current) {
      playCue('chime');
      const box = cardRef.current?.getBoundingClientRect();
      if (box) celebrate.current(box.left + box.width / 2, box.top + box.height / 2, attended);
    }
    wasSending.current = form.status === 'sending';
  }, [form.status, attended, playCue]);

  const done = form.status === 'done' && Boolean(form.saved);

  return (
    <section className="pt-section pt-rsvp" aria-label={t('rsvp.title')}>
      <SectionHead
        title={t('rsvp.title')}
        intro={done || form.closed ? undefined : t('rsvp.lede')}
      />
      {data.rsvp.deadline && !done ? (
        <p className="pt-label pt-rsvp-deadline">
          {t('rsvp.deadline', {
            date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
          })}
        </p>
      ) : null}

      <div ref={cardRef} className="pt-card" data-done={done ? '' : undefined}>
        {done && form.saved ? (
          <div className="pt-thanks" role="status">
            <Bloom small className="pt-thanks-bloom" />
            <p className="pt-label">{t('rsvp.doneLabel')}</p>
            <p className="pt-thanks-text">
              {form.saved.attending
                ? t.plural('rsvp.doneYes', form.saved.passes)
                : t('rsvp.doneNo')}
            </p>
            {form.closed ? null : (
              <button type="button" className="pt-link" onClick={form.edit}>
                {t('rsvp.edit')}
              </button>
            )}
          </div>
        ) : form.closed ? (
          <p className="pt-thanks-text">{t('rsvp.closed')}</p>
        ) : (
          <form
            className="pt-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (form.canSubmit) void form.submit();
            }}
          >
            <div className="pt-choice" role="group" aria-label={t('rsvp.title')}>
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
              <div className="pt-stepper" role="group" aria-labelledby={`${ids}-passes`}>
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
              <label className="pt-field">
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
              <label className="pt-field">
                <span>{t('rsvp.message')}</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.message}
                  onChange={(event) => form.setMessage(event.target.value)}
                />
              </label>
            ) : null}

            <button type="submit" className="pt-button" disabled={!form.canSubmit}>
              {form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}
            </button>
            {form.status === 'error' ? (
              <p className="pt-error" role="alert">
                {t('rsvp.error')}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
