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
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion } from './motion';
import {
  Controls,
  eventDateLine,
  Graduate,
  graduateOf,
  Marquee,
  Section,
  Sweep,
  useSweep,
} from './shared';

import './theme.css';
import './album.css';

/**
 * Pieza 3 · álbum de Promoción, como vista estática.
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
  const { data, locale, links, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const info = graduateOf(data, view, t);
  const { ref: sweepRef, play: playSweep, follow: followLink } = useSweep();

  // `level` vale `minimo` hasta que la pieza despierta (ver `useKitMotion`).
  useEntrances(rootRef, level, [locale, data]);

  const plates = Array.from({ length: PLATE_COUNT }, (_, index) => index);
  const classOf = t('common.classOf', { year: info.year });

  return (
    <>
      <Sweep ref={sweepRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playSweep}
        label={t('common.controls')}
      />

      <main className="pr-main">
        <header className="pr-hero pr-hero--album" data-section="hero">
          <p className="pr-hero__year" aria-hidden="true">
            {info.year}
          </p>
          <div className="pr-hero__text">
            <p className="pr-label pr-hero__tagline">{t('album.label')}</p>
            <Graduate info={info} />
            <p className="pr-label pr-hero__class">
              {[info.school, classOf].filter(Boolean).join(' · ')}
            </p>
            <p className="pr-hero__date">{eventDateLine(view, data, t)}</p>
          </div>
        </header>

        <Marquee words={[classOf, info.name, t('marquee.cheer')]} />

        <Section id="album" title={t('album.title')} className="pr-album">
          <p className="pr-text pr-text--lead" data-rise="">
            {t('album.intro')}
          </p>
          <p className="pr-label" data-rise="">
            {t.plural('album.count', plates.length)}
          </p>
          <ul className="pr-wall">
            {plates.map((index) => (
              <li key={index} data-rise="">
                <figure className="pr-frame">
                  <Plate
                    index={index}
                    title={t('album.photo', {
                      number: view.number(index + 1),
                      total: view.number(plates.length),
                    })}
                  />
                  <figcaption className="pr-frame__tag">{t('album.sample')}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Section>

        {links.site || links.invitation ? (
          <nav className="pr-section pr-more" aria-label={t('album.label')}>
            <div className="pr-more__links" data-rise="">
              {links.site ? (
                <a className="pr-button" href={links.site} onClick={followLink}>
                  {t('album.siteLink')}
                </a>
              ) : null}
              {links.invitation ? (
                <a
                  className="pr-button pr-button--ghost"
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
