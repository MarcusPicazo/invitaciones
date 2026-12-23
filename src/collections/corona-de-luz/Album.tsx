'use client';

import { useRef, type RefObject } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import {
  MotionLevelProvider,
  motionFromProps,
  useMotionLevel,
} from '../_runtime/motion-kit/MotionLevel';

import { Plate, PLATE_COUNT } from './art';
import { Crown } from './Crown';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion } from './motion';
import {
  Backdrop,
  Controls,
  eventDateLine,
  Honoree,
  occasionOf,
  occasionText,
  Section,
  Shine,
  useShine,
} from './shared';

import './theme.css';
import './album.css';

/**
 * Pieza 3 · álbum de Corona de Luz, como vista estática.
 *
 * El álbum de verdad (con las fotos de los invitados) llega en la etapa 8. Por
 * ahora muestra cómo se verá, con láminas de la colección marcadas como
 * "Imagen de muestra": nunca fotos reales.
 */
export default function Album(props: PieceProps) {
  const motion = useKitMotion(motionFromProps(props));
  const rootRef = useRef<HTMLDivElement>(null);
  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="album"
      context={props}
      defaultPalette={manifest.defaultPalette}
      defaultFontPair={manifest.defaultFontPair}
      defaultIntro={manifest.defaultIntro}
      className={fontClassName}
    >
      <MotionLevelProvider value={motion}>
        <AlbumBody {...props} rootRef={rootRef} />
      </MotionLevelProvider>
    </PieceRoot>
  );
}

function AlbumBody(props: PieceProps & { rootRef: RefObject<HTMLDivElement | null> }) {
  const { data, locale, links, lite, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const o = occasionText(t, occasionOf(data));
  const { ref: shineRef, play: playShine, follow: followLink } = useShine();

  // `level` vale `minimo` hasta que la pieza despierta (ver `useKitMotion`).
  useEntrances(rootRef, level, [locale, data]);

  const plates = Array.from({ length: PLATE_COUNT }, (_, index) => index);
  const awake = level !== 'minimo';

  return (
    <>
      <Backdrop lite={lite} awake={awake} />
      <Shine ref={shineRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playShine}
        label={t('common.controls')}
      />

      <main className="cdl-main">
        <header className="cdl-hero cdl-hero--album" data-section="hero">
          <Crown awake={awake && !lite} label={t('crown.spin')} />
          <div className="cdl-hero__text">
            <p className="cdl-label cdl-hero__tagline">{t('album.label')}</p>
            <Honoree data={data} view={view} and={t('common.and')} />
            <p className="cdl-hero__date">{eventDateLine(view, data, t)}</p>
          </div>
        </header>

        <Section id="album" title={t('album.title')} className="cdl-album">
          <p className="cdl-text cdl-text--center" data-rise="">
            {o('albumIntro')}
          </p>
          <p className="cdl-label" data-rise="">
            {t.plural('album.count', plates.length)}
          </p>
          <ul className="cdl-wall cdl-wall--album">
            {plates.map((index) => (
              <li key={index} data-rise="">
                <figure className="cdl-frame cdl-frame--sample">
                  <Plate
                    index={index}
                    title={t('album.photo', {
                      number: view.number(index + 1),
                      total: view.number(plates.length),
                    })}
                  />
                  <figcaption className="cdl-frame__tag">{t('album.sample')}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Section>

        {links.site || links.invitation ? (
          <nav className="cdl-section cdl-more" aria-label={t('album.label')}>
            <div className="cdl-more__links" data-rise="">
              {links.site ? (
                <a className="cdl-button" href={links.site} onClick={followLink}>
                  {t('album.siteLink')}
                </a>
              ) : null}
              {links.invitation ? (
                <a
                  className="cdl-button cdl-button--ghost"
                  href={links.invitation}
                  onClick={followLink}
                >
                  {t('album.invitationLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>
    </>
  );
}
