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

import { Moon, Plate, PLATE_COUNT } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useJardinMotion, useKitMotion } from './motion';
import { Controls, eventDateLine, Garden, LeafCurtain, Names, useLeafCurtain } from './shared';

import './theme.css';

/**
 * Pieza 3 · álbum de Jardín Nocturno, como vista estática.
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
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useLeafCurtain();

  // `level` vale `minimo` hasta que el jardín despierta (ver `useKitMotion`).
  useJardinMotion(rootRef, level, [locale, data]);

  const plates = Array.from({ length: PLATE_COUNT }, (_, index) => index);

  return (
    <>
      <Garden lite={lite} awake={level !== 'minimo'} />
      <LeafCurtain ref={curtainRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playCurtain}
        label={t('common.controls')}
      />

      <main className="jn-main">
        <header className="jn-hero jn-hero--album" data-section="hero">
          <Moon />
          <p className="jn-label jn-hero__tagline">{t('album.label')}</p>
          <Names view={view} and={t('common.and')} />
          <p className="jn-hero__date">{eventDateLine(view, data, t)}</p>
        </header>

        <section
          className="jn-section jn-album"
          data-section="album"
          aria-labelledby="jn-album-title"
        >
          <h2 id="jn-album-title" className="jn-title">
            <span data-lift="">{t('album.title')}</span>
          </h2>
          <p className="jn-text jn-text--center" data-rise="">
            {t('album.intro')}
          </p>
          <p className="jn-label" data-rise="">
            {t.plural('album.count', plates.length)}
          </p>
          <ul className="jn-wall jn-wall--album">
            {plates.map((index) => (
              <li key={index}>
                <figure className="jn-frame" data-leaf="">
                  <div className="jn-frame__art">
                    <Plate
                      index={index}
                      title={t('album.photo', {
                        number: view.number(index + 1),
                        total: view.number(plates.length),
                      })}
                    />
                  </div>
                  <figcaption className="jn-frame__tag">{t('album.sample')}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        {links.site || links.invitation ? (
          <nav className="jn-section jn-more" aria-label={t('album.label')}>
            <div className="jn-more__links" data-rise="">
              {links.site ? (
                <a className="jn-button" href={links.site} onClick={followLink}>
                  {t('album.siteLink')}
                </a>
              ) : null}
              {links.invitation ? (
                <a
                  className="jn-button jn-button--ghost"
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
