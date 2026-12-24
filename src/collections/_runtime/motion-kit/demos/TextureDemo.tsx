import type { Locale } from '@/i18n/locales';

import { Texture, TEXTURE_KINDS, type TextureKind } from '../Texture';

import './group-c.css';

const SAMPLE = {
  en: {
    grain: 'Film grain over a night sky',
    paper: 'Paper fibres under the ink',
    ink: 'Watercolour pools',
    noise: 'Stone dust',
    plain: 'The same surface, flat',
  },
  es: {
    grain: 'Grano de película sobre un cielo de noche',
    paper: 'Fibras de papel bajo la tinta',
    ink: 'Charcos de acuarela',
    noise: 'Polvo de piedra',
    plain: 'La misma superficie, lisa',
  },
} satisfies Record<Locale, Record<TextureKind | 'plain', string>>;

/** Las cuatro texturas sobre la superficie que les toca, junto a la misma superficie lisa. */
export default function TextureDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  return (
    <div className="mkc-tx">
      {TEXTURE_KINDS.map((kind) => (
        <figure key={kind} className="mkc-tx__pair" data-kind={kind}>
          <div className="mkc-tx__swatch" data-testid={`texture-${kind}`}>
            <Texture kind={kind} />
            <span className="mkc-tx__word">{kind}</span>
          </div>
          <div className="mkc-tx__swatch mkc-tx__swatch--plain">
            <span className="mkc-tx__word">{kind}</span>
          </div>
          <figcaption>
            {sample[kind]} · {sample.plain}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
