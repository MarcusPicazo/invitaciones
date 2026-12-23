'use client';

import { useEffect, useId, useRef } from 'react';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, RsvpContext } from '../_contract/types';
import { useRsvpForm } from '../_runtime';
import { Curtain, useCurtain } from '../_runtime/motion-kit/Curtain';
import { useSound } from '../_runtime/motion-kit/Sound';

import { Monogram } from './art';
import { SectionHead, useSettled } from './shared';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  initials: string[];
  /** Numeral romano de la sección (I · II · III). */
  numeral?: string;
}

/**
 * Confirmación de asistencia de Piedra. El formulario lo lleva `useRsvpForm`
 * (funciona sin animaciones); al enviar, una cortina de piedra en tres bandas
 * cierra la lápida y al abrirse deja el agradecimiento grabado.
 */
export function Rsvp({ data, view, t, guest, rsvp, initials, numeral }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const { ref: curtainRef, play: playCurtain } = useCurtain();
  const { playCue } = useSound();
  const ids = useId();
  const settled = useSettled();
  const wasSending = useRef(false);

  // El cue suena solo si el invitado entró con sonido.
  useEffect(() => {
    if (form.status === 'done' && wasSending.current) playCue('chime');
    wasSending.current = form.status === 'sending';
  }, [form.status, playCue]);

  const done = form.status === 'done' && form.saved;

  return (
    <section className="pd-section pd-rsvp" data-section="rsvp" aria-label={t('rsvp.title')}>
      <SectionHead numeral={numeral} title={t('rsvp.title')} />
      {data.rsvp.deadline && !done ? (
        <p className="pd-label pd-rsvp-deadline">
          {t('rsvp.deadline', {
            date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
          })}
        </p>
      ) : null}

      <div className="pd-card" data-done={done ? '' : undefined}>
        {settled ? (
          <Curtain ref={curtainRef} variant="bands" bands={3} contained duration={0.7}>
            <Monogram initials={initials} />
          </Curtain>
        ) : null}

        {done && form.saved ? (
          <div className="pd-thanks" role="status">
            <p className="pd-label">{t('rsvp.doneLabel')}</p>
            <p className="pd-thanks-text">
              {form.saved.attending
                ? t.plural('rsvp.doneYes', form.saved.passes)
                : t('rsvp.doneNo')}
            </p>
            {form.closed ? null : (
              <button type="button" className="pd-link" onClick={form.edit}>
                {t('rsvp.edit')}
              </button>
            )}
          </div>
        ) : form.closed ? (
          <p className="pd-thanks-text">{t('rsvp.closed')}</p>
        ) : (
          <form
            className="pd-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (form.canSubmit) void playCurtain(() => form.submit());
            }}
          >
            <div className="pd-choice" role="group" aria-label={t('rsvp.title')}>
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
              <div className="pd-stepper" role="group" aria-labelledby={`${ids}-passes`}>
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
              <label className="pd-field">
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
              <label className="pd-field">
                <span>{t('rsvp.message')}</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.message}
                  onChange={(event) => form.setMessage(event.target.value)}
                />
              </label>
            ) : null}

            <button type="submit" className="pd-button" disabled={!form.canSubmit}>
              {form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}
            </button>
            {form.status === 'error' ? (
              <p className="pd-error" role="alert">
                {t('rsvp.error')}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
