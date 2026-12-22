import { useEffect, useId, useRef, useState } from 'react';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { GuestContext, PieceMode, RsvpContext } from '../_contract/types';
import { Emphasis, useRsvpForm } from '../_runtime';

import { Arrow, Letters, dateDots, listNames } from './shared';

interface RsvpProps {
  data: EventData;
  view: EventView;
  t: Translator;
  guest: GuestContext | undefined;
  rsvp: RsvpContext;
  mode: PieceMode;
  /** Enlace a la página del evento, si existe. */
  siteHref: string | undefined;
  /** El alto de la sección cambió (formulario ↔ confirmación). */
  onResize: () => void;
}

/**
 * Confirmación de asistencia. El comportamiento es de `useRsvpForm`; aquí solo
 * está cómo se ve. La entrada de la tarjeta final es CSS: funciona sin GSAP.
 */
export function Rsvp({ data, view, t, guest, rsvp, mode, siteHref, onResize }: RsvpProps) {
  const form = useRsvpForm(guest, rsvp);
  const ids = useId();
  const doneRef = useRef<HTMLDivElement>(null);
  const firstOptionRef = useRef<HTMLInputElement>(null);
  const [needsChoice, setNeedsChoice] = useState(false);
  /** La respuesta se acaba de enviar en esta visita: la tarjeta entra animada. */
  const [fresh, setFresh] = useState(false);

  const passes = guest?.passes ?? 1;
  const saved = form.status === 'done' ? form.saved : undefined;
  const showDone = Boolean(saved);

  const resizeRef = useRef(onResize);
  useEffect(() => {
    resizeRef.current = onResize;
  });
  useEffect(() => {
    resizeRef.current();
    if (showDone && fresh) doneRef.current?.focus({ preventScroll: true });
  }, [showDone, fresh]);

  const deadline = data.rsvp.deadline
    ? view.otherDate(data.rsvp.deadline, { day: 'numeric', month: 'long', year: 'numeric' })
    : '';
  const error = needsChoice ? t('rsvp.choose') : form.status === 'error' ? t('rsvp.error') : '';

  return (
    <section className="ctz-sec ctz-rsvp" aria-labelledby={`${ids}-title`}>
      <div className="ctz-wrap ctz-rsvp-grid">
        <div>
          <p className="ctz-mono ctz-kicker">
            {deadline ? t('rsvp.kickerDeadline', { date: deadline }) : t('rsvp.kicker')}
          </p>
          <h2 className="ctz-h2" id={`${ids}-title`}>
            <Emphasis text={t.plural('rsvp.title', passes)} />
          </h2>
        </div>

        <div className="ctz-rsvp-box">
          {saved ? (
            <div
              className="ctz-done"
              ref={doneRef}
              tabIndex={-1}
              role="status"
              data-no={saved.attending ? undefined : ''}
              data-fresh={fresh ? '' : undefined}
            >
              <div className="ctz-done-sun" aria-hidden="true" />
              <p className="ctz-mono">
                {saved.attending
                  ? t('rsvp.doneKickerYes', { date: dateDots(view, t) })
                  : t('rsvp.doneKickerNo')}
              </p>
              <h3 className="ctz-done-t">
                <Letters
                  indexed
                  text={t.plural(saved.attending ? 'rsvp.doneYes' : 'rsvp.doneNo', passes)}
                />
              </h3>
              <dl className="ctz-done-d">
                <div>
                  <dt className="ctz-mono">{t('rsvp.name')}</dt>
                  <dd>{guest?.name ?? t('invitation.guestFallback')}</dd>
                </div>
                {saved.attending ? (
                  <div>
                    <dt className="ctz-mono">{t('rsvp.seats')}</dt>
                    <dd>
                      {t('rsvp.seatsOf', {
                        used: view.number(saved.passes),
                        max: view.number(form.maxPasses),
                      })}
                    </dd>
                  </div>
                ) : null}
                {saved.attending && saved.diet ? (
                  <div>
                    <dt className="ctz-mono">{t('rsvp.dietShort')}</dt>
                    <dd>{saved.diet}</dd>
                  </div>
                ) : null}
              </dl>
              {saved.message ? (
                <blockquote className="ctz-done-q">
                  {t('rsvp.quote', { text: saved.message })}
                </blockquote>
              ) : null}
              {siteHref || !form.closed ? (
                <div className="ctz-done-a">
                  {siteHref ? (
                    <a className="ctz-btn" href={siteHref} data-curtain="">
                      <span>{t('rsvp.siteLink')}</span>
                      <Arrow />
                    </a>
                  ) : null}
                  {form.closed ? null : (
                    <button
                      type="button"
                      className="ctz-lnk ctz-mono"
                      onClick={() => {
                        setFresh(false);
                        form.edit();
                      }}
                    >
                      {t('rsvp.edit')}
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          ) : form.closed ? (
            <p className="ctz-lede">{t('rsvp.closed')}</p>
          ) : (
            <form
              className="ctz-form"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                if (form.attending === null) {
                  setNeedsChoice(true);
                  firstOptionRef.current?.focus();
                  return;
                }
                setFresh(true);
                void form.submit();
              }}
            >
              <fieldset className="ctz-seg">
                <legend className="ctz-mono">{t('rsvp.attendance')}</legend>
                <label className="ctz-opt">
                  <input
                    ref={firstOptionRef}
                    type="radio"
                    name={`${ids}-attending`}
                    checked={form.attending === true}
                    onChange={() => {
                      setNeedsChoice(false);
                      form.setAttending(true);
                    }}
                  />
                  <span>{t.plural('rsvp.yes', passes)}</span>
                </label>
                <label className="ctz-opt">
                  <input
                    type="radio"
                    name={`${ids}-attending`}
                    checked={form.attending === false}
                    onChange={() => {
                      setNeedsChoice(false);
                      form.setAttending(false);
                    }}
                  />
                  <span>{t.plural('rsvp.no', passes)}</span>
                </label>
              </fieldset>

              {form.attending !== false && form.maxPasses > 1 ? (
                <div className="ctz-field" role="group" aria-labelledby={`${ids}-passes`}>
                  <span className="ctz-mono" id={`${ids}-passes`}>
                    {t('rsvp.passes')}
                  </span>
                  <div className="ctz-stepper">
                    <button
                      type="button"
                      aria-label={t('rsvp.fewer')}
                      disabled={form.passes <= 1}
                      onClick={() => form.setPasses(form.passes - 1)}
                    >
                      −
                    </button>
                    <output aria-live="polite" aria-labelledby={`${ids}-passes`}>
                      {view.number(form.passes)}
                    </output>
                    <button
                      type="button"
                      aria-label={t('rsvp.more')}
                      disabled={form.passes >= form.maxPasses}
                      onClick={() => form.setPasses(form.passes + 1)}
                    >
                      +
                    </button>
                    <span className="ctz-mono">
                      {t('rsvp.of', { max: view.number(form.maxPasses) })}
                    </span>
                  </div>
                </div>
              ) : null}

              {data.rsvp.askDiet && form.attending !== false ? (
                <label className="ctz-field">
                  <span className="ctz-mono">{t('rsvp.diet')}</span>
                  <input
                    type="text"
                    maxLength={200}
                    autoComplete="off"
                    placeholder={t('rsvp.dietPlaceholder')}
                    value={form.diet}
                    onChange={(event) => form.setDiet(event.target.value)}
                  />
                </label>
              ) : null}

              {data.rsvp.askMessage ? (
                <label className="ctz-field">
                  <span className="ctz-mono">{t('rsvp.message')}</span>
                  <textarea
                    rows={3}
                    maxLength={500}
                    placeholder={t('rsvp.messagePlaceholder', {
                      names: listNames(view.names, view.locale),
                    })}
                    value={form.message}
                    onChange={(event) => form.setMessage(event.target.value)}
                  />
                </label>
              ) : null}

              <p className="ctz-err" role="alert">
                {error}
              </p>
              <button
                className="ctz-btn ctz-solid"
                type="submit"
                data-magnetic=""
                disabled={form.status === 'sending'}
              >
                <span>{form.status === 'sending' ? t('rsvp.sending') : t('rsvp.send')}</span>
                <Arrow />
              </button>
              {mode === 'demo' ? <p className="ctz-note">{t('rsvp.demoNote')}</p> : null}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
