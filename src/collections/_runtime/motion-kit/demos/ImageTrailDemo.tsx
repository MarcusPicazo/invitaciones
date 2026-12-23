'use client';

import type { Locale } from '@/i18n/locales';

import { ImageTrail } from '../ImageTrail';
import { getKitTranslator } from '../messages';
import { useMotionLevel } from '../MotionLevel';

import { SAMPLE_ART } from './groupBArt';

import './group-b.css';

/** Datos de muestra y notas del tablero interno. */
const COPY: Record<Locale, { title: string; text: string; hint: string; calm: string }> = {
  en: {
    title: 'Our story',
    text: 'We met on a rainy Tuesday, shared one umbrella and never gave it back.',
    hint: 'Drag your finger or move the cursor across the card. A tap drops one too.',
    calm: 'No trail at this level: the collection shows the photos as a plain gallery instead.',
  },
  es: {
    title: 'Nuestra historia',
    text: 'Nos conocimos un martes de lluvia, compartimos un paraguas y nunca lo devolvimos.',
    hint: 'Arrastra el dedo o mueve el cursor sobre la tarjeta. Un toque también suelta una.',
    calm: 'En este nivel no hay estela: la colección muestra las fotos como una galería normal.',
  },
};

const IMAGES = SAMPLE_ART.map((src) => ({ src }));

export default function ImageTrailDemo({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const t = getKitTranslator(locale);
  const cine = useMotionLevel() === 'cine';

  return (
    <div>
      <ImageTrail images={IMAGES} threshold={80} className="mkb-stage mkb-stage--paper">
        <div style={{ maxWidth: '26ch', padding: 24 }} data-testid="trail-content">
          <p className="mkb-stage__title">{copy.title}</p>
          <p>{copy.text}</p>
        </div>
      </ImageTrail>
      {cine ? null : (
        <div className="mkb-row" style={{ marginTop: 16 }}>
          {IMAGES.slice(0, 4).map((image) => (
            // eslint-disable-next-line @next/next/no-img-element -- demostración sin Next
            <img
              key={image.src}
              src={image.src}
              alt={t('media.sample')}
              width={80}
              height={100}
              loading="lazy"
              style={{ borderRadius: 4 }}
            />
          ))}
        </div>
      )}
      <p className="mkb-note">{cine ? copy.hint : copy.calm}</p>
    </div>
  );
}
