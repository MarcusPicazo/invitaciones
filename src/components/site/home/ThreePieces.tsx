import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import type { CSSProperties } from 'react';

import { getCollection, type CollectionSlug } from '@/collections/_contract/registry';
import type { Locale } from '@/i18n/locales';

import { ChapterHead, chapterEm } from './ChapterHead';
import { ScrollScene } from './ScrollScene';

/**
 * Capítulo 4 · "Un diseño, tres piezas": una sola tarjeta que se despliega
 * como un libro con el scroll (Ribbit). De izquierda a derecha en escritorio;
 * hacia abajo, en tres pasos, en celular. Cada hoja es una pieza real de la
 * misma colección (sus miniaturas) con una frase.
 *
 * El despliegue es CSS: `ScrollScene` solo escribe `data-step` (0–2) y cada
 * hoja gira sobre su bisagra con una transición.
 */
const PIECES = ['invitation', 'site', 'album'] as const;
/** Colección cuyas tres piezas se muestran (tiene las tres miniaturas). */
const SHOWN: CollectionSlug = 'velo';

export async function ThreePieces({ locale }: { locale: Locale }) {
  const t = await getTranslations('Home.pieces');
  const tCollections = await getTranslations('Collections');
  const tPieces = await getTranslations('Pieces');
  const { manifest } = getCollection(SHOWN);
  const name = manifest.name[locale];

  return (
    <ScrollScene
      id="piezas"
      className="st-piezas"
      length={1.3}
      marks={[0.2, 0.55]}
      labelledBy="piezas-titulo"
    >
      <ChapterHead
        id="piezas-titulo"
        count="04"
        kicker={t('kicker')}
        title={t.rich('title', chapterEm)}
      />
      <ol className="st-piezas__libro">
        {PIECES.map((piece, index) => {
          const thumbnail = manifest.thumbnails[locale][piece];
          return (
            <li key={piece} className="st-piezas__hoja" style={{ '--i': index } as CSSProperties}>
              <div className="st-piezas__cara">
                {thumbnail ? (
                  <Image
                    src={thumbnail.src}
                    width={thumbnail.width}
                    height={thumbnail.height}
                    alt={tCollections('thumbnailAlt', { piece: tPieces(piece), collection: name })}
                    sizes="(min-width: 768px) 220px, 30vw"
                    loading="lazy"
                    placeholder={thumbnail.blurDataURL ? 'blur' : 'empty'}
                    blurDataURL={thumbnail.blurDataURL}
                    className="st-piezas__foto"
                  />
                ) : null}
                <div className="st-piezas__texto">
                  <span className="st-piezas__num voz-mono" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="st-piezas__nombre voz-serif">{t(`${piece}.title`)}</h3>
                  <p className="st-piezas__frase">{t(`${piece}.text`)}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="st-piezas__nota voz-mono">{t('shown', { collection: name })}</p>
    </ScrollScene>
  );
}
