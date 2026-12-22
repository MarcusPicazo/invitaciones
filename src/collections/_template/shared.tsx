import type { Locale } from '@/i18n/locales';
import { locales, localeNames } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import { pad, useCountdown } from '../_runtime';

/**
 * Partes que comparten la invitación y la página del evento de esta colección.
 * Nada aquí lleva texto fijo: todo sale de `messages/*.json` o de los datos.
 */

interface LanguageButtonProps {
  data: EventData;
  locale: Locale;
  t: Translator;
  onLocaleChange: ((locale: Locale) => void) | undefined;
}

/** Botón de idioma. Solo aparece si el evento tiene más de un idioma activo. */
export function LanguageButton({ data, locale, t, onLocaleChange }: LanguageButtonProps) {
  const next = locales.find(
    (candidate) => candidate !== locale && data.locales.includes(candidate),
  );
  if (!onLocaleChange || !next) return null;
  return (
    <button
      type="button"
      className="tpl-lang"
      lang={next}
      aria-label={t('common.switchLanguageLabel')}
      onClick={() => onLocaleChange(next)}
    >
      {localeNames[next]}
    </button>
  );
}

export function Countdown({ view, t }: { view: EventView; t: Translator }) {
  const left = useCountdown(view.startsAtMs);
  if (left?.done) {
    return <p className="tpl-count-done">{t('countdown.done')}</p>;
  }
  const units = [
    ['days', left ? String(left.days) : '--'],
    ['hours', left ? pad(left.hours) : '--'],
    ['minutes', left ? pad(left.minutes) : '--'],
    ['seconds', left ? pad(left.seconds) : '--'],
  ] as const;
  return (
    // El contador cambia cada segundo: no se anuncia a lectores de pantalla en cada tic.
    <dl className="tpl-count" aria-label={t('countdown.title')}>
      {units.map(([unit, value]) => (
        <div key={unit}>
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

export function Venues({ data, view, t }: { data: EventData; view: EventView; t: Translator }) {
  if (data.venues.length === 0) return null;
  return (
    <section className="tpl-section" aria-labelledby="tpl-venues">
      <h2 id="tpl-venues">{t('venues.title')}</h2>
      <ul className="tpl-venues">
        {data.venues.map((venue) => (
          <li key={venue.id}>
            <p className="tpl-label">{t(`venues.${venue.kind}`)}</p>
            <h3>{venue.name}</h3>
            {venue.time ? <p>{view.time(venue.time)}</p> : null}
            {venue.address ? <p>{venue.address}</p> : null}
            {venue.mapUrl ? (
              <a href={venue.mapUrl} target="_blank" rel="noopener noreferrer">
                {t('venues.map')}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
