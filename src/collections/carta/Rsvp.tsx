'use client';

import { useEffect, useId, useRef } from 'react';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, RsvpContext } from '../_contract/types';
import { useRsvpForm } from '../_runtime';
import { ConfirmRitual } from '../_runtime/motion-kit/Confirm';
import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { useSound } from '../_runtime/motion-kit/Sound';

import { Seal } from './art';
import { morphWax } from './morph';
import { PageHead } from './shared';
import { WAX_DROP, WAX_PUDDLE } from './wax';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  initials: string[];
}

/**
 * Confirmación de asistencia de Carta: la respuesta se sella con lacre.
 *
 * El formulario lo lleva `useRsvpForm` (funciona sin animaciones). En lugar del
 * botón de enviar va el ritual `stamp` de la biblioteca: al presionarlo, una
 * gota de lacre se derrite sobre el papel (MorphSVG) y el sello con el
 * monograma cae y se imprime encima. El golpe suena solo si el invitado entró
 * con sonido. Quien no quiere el gesto tiene el botón "Enviar mi respuesta".
 */
export function Rsvp({ data, view, t, guest, rsvp, initials }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const { playCue } = useSound();
  const level = useMotionLevel();
  const ids = useId();
  const meltRef = useRef<SVGPathElement>(null);
  const stopMelt = useRef<(() => void) | undefined>(undefined);

  useEffect(() => () => stopMelt.current?.(), []);

  const done = form.status === 'done' && Boolean(form.saved);
  const sealed = done || form.status === 'sending';

  const confirm = () => {
    stopMelt.current?.();
    if (level !== 'minimo') {
      stopMelt.current = morphWax(meltRef.current, WAX_DROP, WAX_PUDDLE, 0.5);
    }
    void form.submit();
  };

  return (
    <section className="ca-section ca-rsvp" aria-label={t('rsvp.title')}>
      <PageHead title={t('rsvp.title')} intro={done || form.closed ? undefined : t('rsvp.lede')} />
      {data.rsvp.deadline && !done ? (
        <p className="ca-label ca-rsvp-deadline">
          {t('rsvp.deadline', {
            date: view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long' }),
          })}
        </p>
      ) : null}

      <div className="ca-card" data-done={done ? '' : undefined}>
        {done && form.saved ? (
          <div className="ca-thanks" role="status">
            <p className="ca-label">{t('rsvp.doneLabel')}</p>
            <p className="ca-thanks-text">
              {form.saved.attending
                ? t.plural('rsvp.doneYes', form.saved.passes)
                : t('rsvp.doneNo')}
            </p>
          </div>
        ) : form.closed ? (
          <p className="ca-thanks-text">{t('rsvp.closed')}</p>
        ) : (
          <form
            className="ca-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (form.canSubmit) confirm();
            }}
          >
            <div className="ca-choice" role="group" aria-label={t('rsvp.title')}>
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
              <div className="ca-stepper" role="group" aria-labelledby={`${ids}-passes`}>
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
              <label className="ca-field">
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
              <label className="ca-field">
                <span>{t('rsvp.message')}</span>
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
          <div className="ca-ritual" data-sealed={sealed ? '' : undefined}>
            {/* El lacre derretido: queda debajo del sello, asomando por el borde. */}
            <svg className="ca-melt" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
              <path ref={meltRef} d={WAX_PUDDLE} />
            </svg>
            <ConfirmRitual
              variant="stamp"
              labels={{
                prompt: form.status === 'sending' ? t('rsvp.sending') : t('rsvp.seal'),
                tap: t('rsvp.sealTap'),
                done: t('rsvp.sealed'),
              }}
              disabled={!form.canSubmit}
              done={done}
              onConfirm={confirm}
              onCue={playCue}
            >
              <Seal initials={initials} />
            </ConfirmRitual>
          </div>
        )}

        {form.status === 'error' ? (
          <p className="ca-error" role="alert">
            {t('rsvp.error')}
          </p>
        ) : null}
        {done && !form.closed ? (
          <button type="button" className="ca-link" onClick={form.edit}>
            {t('rsvp.edit')}
          </button>
        ) : null}
      </div>
    </section>
  );
}
