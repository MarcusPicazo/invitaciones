'use client';

import { useEffect, useId, useRef, useState } from 'react';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, RsvpContext } from '../_contract/types';
import { useRsvpForm } from '../_runtime';
import { Curtain, useCurtain } from '../_runtime/motion-kit/Curtain';
import { useSound } from '../_runtime/motion-kit/Sound';

import { Monogram } from './art';
import { brushMask } from './brush';
import { Scrub } from './scenes';
import { useSettled } from './shared';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  initials: string[];
}

/**
 * Confirmación de asistencia de Velo. El formulario lo lleva `useRsvpForm`
 * (funciona sin animaciones). La tarjeta llega bajo una seda que se levanta con
 * el scroll; al enviar, una pincelada la cubre y al retirarse deja ver el
 * agradecimiento. El título vive en el brochazo que abre el capítulo.
 */
export function Rsvp({ data, view, t, guest, rsvp, initials }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const { ref: curtainRef, play: playCurtain } = useCurtain();
  const { playCue } = useSound();
  const ids = useId();
  const settled = useSettled();
  const wasSending = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  // Alto de la tarjeta al enviar: el agradecimiento la conserva (no se encoge).
  const [held, setHeld] = useState<number>();

  // El cue suena solo si el invitado entró con sonido.
  useEffect(() => {
    if (form.status === 'done' && wasSending.current) playCue('chime');
    wasSending.current = form.status === 'sending';
  }, [form.status, playCue]);

  const done = form.status === 'done' && form.saved;

  return (
    <Scrub
      as="section"
      className="vl-rsvp vl-t-bg vl-o4"
      data-chapter="rsvp"
      aria-label={t('rsvp.title')}
    >
      {data.rsvp.deadline && !done ? (
        <p className="vl-rsvp-deadline">
          {t('rsvp.deadline', {
            date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
          })}
        </p>
      ) : null}

      <div
        ref={cardRef}
        className="vl-card"
        data-done={done ? '' : undefined}
        style={done && held ? { minHeight: held } : undefined}
      >
        {/* La seda que cubre la tarjeta: se levanta con el scroll (solo con movimiento). */}
        <span className="vl-card-veil" aria-hidden="true" />
        {settled ? (
          <Curtain ref={curtainRef} variant="mask" mask={brushMask} contained duration={0.7}>
            <Monogram initials={initials} />
          </Curtain>
        ) : null}

        {done && form.saved ? (
          <div className="vl-thanks" role="status">
            <p className="vl-label">{t('rsvp.doneLabel')}</p>
            <p className="vl-thanks-text">
              {form.saved.attending
                ? t.plural('rsvp.doneYes', form.saved.passes)
                : t('rsvp.doneNo')}
            </p>
            {form.closed ? null : (
              <button type="button" className="vl-link" onClick={form.edit}>
                {t('rsvp.edit')}
              </button>
            )}
          </div>
        ) : form.closed ? (
          <p className="vl-thanks-text">{t('rsvp.closed')}</p>
        ) : (
          <form
            className="vl-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (!form.canSubmit) return;
              setHeld(cardRef.current?.offsetHeight);
              void playCurtain(() => form.submit());
            }}
          >
            <div className="vl-choice" role="group" aria-label={t('rsvp.title')}>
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
              <div className="vl-stepper" role="group" aria-labelledby={`${ids}-passes`}>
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
              <label className="vl-field">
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
              <label className="vl-field">
                <span>{t('rsvp.message')}</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.message}
                  onChange={(event) => form.setMessage(event.target.value)}
                />
              </label>
            ) : null}

            <button type="submit" className="vl-button" disabled={!form.canSubmit}>
              {form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}
            </button>
            {form.status === 'error' ? (
              <p className="vl-error" role="alert">
                {t('rsvp.error')}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </Scrub>
  );
}
