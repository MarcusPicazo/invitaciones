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

import { PLATE_COUNT, SignArt } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useEntrances, useKitMotion } from './motion';
import { PhotoGrid } from './PhotoGrid';
import {
  Backdrop,
  Blackout,
  Controls,
  eventDateLine,
  Marquee,
  marqueeItems,
  NeonName,
  occasionOf,
  occasionText,
  Section,
  useBlackout,
} from './shared';

import './theme.css';
import './album.css';

/**
 * Pieza 3 · álbum de Neón Dulce, como vista estática.
 *
 * El álbum de verdad (con las fotos de los invitados) llega en la etapa 8. Por
 * ahora muestra cómo se verá: el muro que se arrastra, se acerca y se bloquea a
 * pantalla completa, con láminas de la colección marcadas como "Imagen de
 * muestra". Nunca fotos reales.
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
  const { ref: blackoutRef, play: playBlackout, follow: followLink } = useBlackout();

  // `level` vale `minimo` hasta que la pieza despierta (ver `useKitMotion`).
  useEntrances(rootRef, level, [locale, data]);

  return (
    <>
      <Backdrop />
      <Blackout ref={blackoutRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playBlackout}
        label={t('common.controls')}
      />

      <main className="nd-main">
        <header className="nd-hero nd-hero--album" data-section="hero">
          <SignArt number={o('number')} className="nd-hero__sign" />
          <div className="nd-hero__text">
            <p className="nd-label">{t('album.label')}</p>
            <NeonName data={data} view={view} and={t('common.and')} />
            <p className="nd-hero__date">{eventDateLine(view, data, t)}</p>
          </div>
        </header>

        <Marquee items={marqueeItems(view, data, o('marquee'), t('common.and'))} />

        <Section id="album" title={t('album.title')} className="nd-album">
          <p className="nd-text nd-text--center" data-rise="">
            {o('albumIntro')}
          </p>
          <p className="nd-label" data-rise="">
            {t.plural('album.count', PLATE_COUNT)}
          </p>
          <PhotoGrid
            photos={[]}
            t={t}
            lite={lite}
            plateLabel={(number) => t('album.photo', { number: view.number(number) })}
            sampleLabel={t('album.sample')}
          />
        </Section>

        {links.site || links.invitation ? (
          <nav className="nd-section nd-more" aria-label={t('album.label')}>
            <div className="nd-more__links" data-rise="">
              {links.site ? (
                <a className="nd-button" href={links.site} onClick={followLink}>
                  {t('album.siteLink')}
                </a>
              ) : null}
              {links.invitation ? (
                <a
                  className="nd-button nd-button--ghost"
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
