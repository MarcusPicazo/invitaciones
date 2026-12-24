'use client';

import { memo, useDeferredValue, useRef, type RefObject } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import {
  MotionLevelProvider,
  motionFromProps,
  useMotionLevel,
} from '../_runtime/motion-kit/MotionLevel';

import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { useJardinMotion } from './motion';
import { Plate, PLATE_COUNT } from './plates';
import {
  Chapter,
  Controls,
  Fireflies,
  Guide,
  HeroScene,
  LeafCurtain,
  Ribbon,
  sequence,
  useLeafCurtain,
} from './shared';

import './theme.css';

/**
 * Pieza 3 · álbum de Jardín Nocturno, como vista estática.
 *
 * El álbum de verdad (con las fotos de los invitados) llega en la etapa 8. Por
 * ahora muestra cómo se verá, con láminas de la colección marcadas como
 * "Imagen de muestra": nunca fotos reales. Cuatro escenas (ver `GUION.md`).
 */
export default function Album(incoming: PieceProps) {
  // Ver `useDeferredValue` en `EventSite.tsx`.
  const props = useDeferredValue(incoming);
  const motion = motionFromProps(props);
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
        <Fireflies lite={props.lite}>
          <AlbumBody {...props} rootRef={rootRef} />
        </Fireflies>
      </MotionLevelProvider>
    </PieceRoot>
  );
}

/** La luciérnaga guía, capítulo por capítulo (ver `GUION.md`). */
const GUIDE = {
  hero: { x: 70, y: 30, scale: 1, color: 'var(--jn-glow)' },
  intro: { x: 84, y: 22, scale: 0.7 },
  plates: { x: 16, y: 14, scale: 0.7, color: 'var(--jn-gold)' },
  last: { x: 50, y: 24, scale: 2.2, color: 'var(--jn-glow)' },
} as const;

/** La lámina que cierra el álbum a sangre: la mesa bajo la guirnalda. */
const LAST_PLATE = 4;

const AlbumBody = memo(function AlbumBody(
  props: PieceProps & { rootRef: RefObject<HTMLDivElement | null> },
) {
  const { data, locale, links, lite, onLocaleChange, rootRef } = props;
  const t = getTranslator(locale);
  const level = useMotionLevel();
  const view = createEventView(data, locale);
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useLeafCurtain();

  useJardinMotion(rootRef, level, [locale, data]);

  const plates = Array.from({ length: PLATE_COUNT }, (_, index) => index);

  return (
    <>
      <LeafCurtain ref={curtainRef} />
      <Controls
        data={data}
        locale={locale}
        onLocaleChange={onLocaleChange}
        play={playCurtain}
        label={t('common.controls')}
      />

      <main className="jn-main">
        <Guide states={GUIDE} />
        <HeroScene
          view={view}
          data={data}
          t={t}
          lite={lite}
          tagline={t('album.label')}
          big={{ text: t('album.word'), flourish: t('album.tail'), label: t('album.title') }}
          length={1.2}
          hint={t('album.scroll')}
        />
        {sequence([
          {
            id: 'intro',
            render: (tone) => (
              <Chapter
                id="intro"
                tone={tone}
                className="jn-promise"
                labelledBy="jn-album-title"
                edges={[{ art: 'fern', corner: 'tr', layer: 2 }]}
                hold
              >
                <h2 id="jn-album-title" className="jn-label">
                  {t('album.title')}
                </h2>
                <p className="jn-quote" data-rise="">
                  {t('album.intro')}
                </p>
                <p className="jn-promise__count" data-rise="">
                  {t.plural('album.count', plates.length)}
                </p>
              </Chapter>
            ),
          },
          {
            id: 'plates',
            card: t('album.ribbon'),
            render: (tone) => (
              <Chapter id="plates" tone={tone} className="jn-gallery" label={t('album.label')}>
                <Ribbon
                  label={t('album.label')}
                  items={plates.map((index) => (
                    <figure key={index} className="jn-frame">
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
                  ))}
                />
              </Chapter>
            ),
          },
          {
            id: 'last',
            tone: 'ember',
            render: (tone) => (
              <Chapter id="last" tone={tone} className="jn-last" label={t('album.last')}>
                <div className="jn-last__art" aria-hidden="true">
                  <Plate index={LAST_PLATE} />
                </div>
                <p className="jn-last__line" data-rise="">
                  {t('album.last')}
                </p>
                {links.site || links.invitation ? (
                  <nav className="jn-more" aria-label={t('album.label')}>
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
              </Chapter>
            ),
          },
        ])}
      </main>
    </>
  );
});
