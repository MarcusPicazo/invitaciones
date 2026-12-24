'use client';

import type { Locale } from '@/i18n/locales';

import { BigWord } from '../BigWord';

import { demoDisplay } from './groupCFonts';

import './group-c.css';

const SAMPLE = {
  en: {
    yes: 'Yes.',
    yesTail: 'we will',
    date: '14.03',
    dateTail: 'two thousand twenty-seven',
    place: 'Oaxaca',
    note: 'Scroll: each word rises through its mask, travels from light to heavy and leaves through a mask at the top. The second one uses two layers instead of a variable font.',
  },
  es: {
    yes: 'Sí.',
    yesTail: 'queremos',
    date: '14.03',
    dateTail: 'dos mil veintisiete',
    place: 'Oaxaca',
    note: 'Al bajar: cada palabra sube por su máscara, viaja de ligera a pesada y sale por arriba con otra máscara. La segunda usa dos capas en lugar de una fuente variable.',
  },
} satisfies Record<Locale, Record<string, string>>;

/** Tres momentos a pantalla completa: palabra con remate, cifra y nombre del lugar. */
export default function BigWordDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  return (
    <div className={`mkc-bleed mkc-bw ${demoDisplay.variable}`}>
      <p className="mkc-note mkc-bw__note">{sample.note}</p>
      <div className="mkc-bw__screen mkc-bw__screen--one">
        <BigWord
          as="h3"
          text={sample.yes}
          flourish={sample.yesTail}
          weight={[150, 800]}
          ratio={1.08}
          exit
        />
      </div>
      <div className="mkc-bw__screen mkc-bw__screen--two">
        <BigWord
          text={sample.date}
          flourish={sample.dateTail}
          weight={[300, 800]}
          axis="layers"
          ratio={1.08}
          exit
        />
      </div>
      <div className="mkc-bw__screen mkc-bw__screen--three">
        <BigWord text={sample.place} reveal="chars" weight={[100, 900]} ratio={1.08} />
      </div>
    </div>
  );
}
