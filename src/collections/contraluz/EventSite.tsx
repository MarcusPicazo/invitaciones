'use client';

import { useRef } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { Chars, PieceRoot, useMotion } from '../_runtime';

import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Countdown, LanguageButton, Venues } from './shared';

import './theme.css';

/**
 * Pieza 2: página del evento. Pinta todas las secciones que el anfitrión
 * activó. Una sección apagada o sin contenido no deja hueco ni título vacío.
 */
export default function EventSite(props: PieceProps) {
  const { data, locale, links, branding, reducedMotion, onLocaleChange } = props;
  const t = getTranslator(locale);
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const { schedule, dressCode, gifts, notes, countdown } = data.sections;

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

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="site"
      context={props}
      defaultPalette={manifest.defaultPalette}
      className={fontClassName}
    >
      <LanguageButton data={data} locale={locale} t={t} onLocaleChange={onLocaleChange} />

      <main>
        <header className="ctz-hero">
          <p className="ctz-label">
            {view.text(data.invitation.tagline) || t(`types.${data.type}`)}
          </p>
          <h1 className="ctz-title">
            <Chars text={view.title} />
          </h1>
          <p className="ctz-date">
            {view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          {view.text(data.place) ? <p className="ctz-place">{view.text(data.place)}</p> : null}
        </header>

        {countdown.enabled ? (
          <section className="ctz-section" data-reveal="">
            <h2>{t('countdown.title')}</h2>
            <Countdown view={view} t={t} />
          </section>
        ) : null}

        <div data-reveal="">
          <Venues data={data} view={view} t={t} />
        </div>

        {schedule.enabled && schedule.items.length > 0 ? (
          <section className="ctz-section" data-reveal="">
            <h2>{view.text(schedule.heading) || t('schedule.title')}</h2>
            <ol className="ctz-schedule">
              {schedule.items.map((item, index) => (
                <li key={index} data-highlight={item.highlight ? '' : undefined}>
                  <time>{view.time(item.time)}</time>
                  <span>{view.text(item.title)}</span>
                  {view.text(item.detail) ? <small>{view.text(item.detail)}</small> : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {dressCode.enabled && (view.text(dressCode.code) || view.text(dressCode.detail)) ? (
          <section className="ctz-section" data-reveal="">
            <h2>{view.text(dressCode.heading) || t('dressCode.title')}</h2>
            {view.text(dressCode.code) ? (
              <p className="ctz-big">{view.text(dressCode.code)}</p>
            ) : null}
            {view.text(dressCode.detail) ? <p>{view.text(dressCode.detail)}</p> : null}
          </section>
        ) : null}

        {gifts.enabled && gifts.items.length > 0 ? (
          <section className="ctz-section" data-reveal="">
            <h2>{view.text(gifts.heading) || t('gifts.title')}</h2>
            <ul className="ctz-list">
              {gifts.items.map((gift, index) => (
                <li key={index}>
                  <span>{view.text(gift.title)}</span>
                  {view.text(gift.detail) ? <small>{view.text(gift.detail)}</small> : null}
                  {gift.url ? (
                    <a href={gift.url} target="_blank" rel="noopener noreferrer">
                      {t('gifts.open')}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {notes.enabled && notes.items.length > 0 ? (
          <section className="ctz-section" data-reveal="">
            <h2>{view.text(notes.heading) || t('notes.title')}</h2>
            {notes.items.map((note, index) => (
              <details key={index} className="ctz-note-item">
                <summary>{view.text(note.title)}</summary>
                <p>{view.text(note.text)}</p>
              </details>
            ))}
          </section>
        ) : null}

        {links.invitation ? (
          <p className="ctz-section">
            <a className="ctz-button" href={links.invitation}>
              {t('site.invitationLink')}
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
