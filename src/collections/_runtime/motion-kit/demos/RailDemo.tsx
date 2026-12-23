'use client';

import type { Locale } from '@/i18n/locales';

import { getKitTranslator } from '../messages';
import { Rail } from '../Rail';

import './group-a.css';

const SAMPLE = {
  en: [
    {
      id: 'mkd-rail-2017',
      label: '2017',
      title: 'A borrowed umbrella',
      text: 'A rainy Tuesday, one umbrella and two strangers going the same way.',
    },
    {
      id: 'mkd-rail-2019',
      label: '2019',
      title: 'The smallest apartment',
      text: 'Forty square meters, one plant that survived and a cat that adopted us.',
    },
    {
      id: 'mkd-rail-2021',
      label: '2021',
      title: 'A yes by the sea',
      text: 'Sunrise in Mazunte. The ring was hidden in a bag of sweet bread.',
    },
    {
      id: 'mkd-rail-2027',
      label: '2027',
      title: 'The wedding',
      text: 'October 18. We saved you a seat at the long table.',
    },
  ],
  es: [
    {
      id: 'mkd-rail-2017',
      label: '2017',
      title: 'Un paraguas prestado',
      text: 'Un martes de lluvia, un paraguas y dos desconocidos que iban para el mismo lado.',
    },
    {
      id: 'mkd-rail-2019',
      label: '2019',
      title: 'El departamento más chico',
      text: 'Cuarenta metros cuadrados, una planta que sobrevivió y un gato que nos adoptó.',
    },
    {
      id: 'mkd-rail-2021',
      label: '2021',
      title: 'Un sí frente al mar',
      text: 'Amanecer en Mazunte. El anillo iba escondido en una bolsa de pan dulce.',
    },
    {
      id: 'mkd-rail-2027',
      label: '2027',
      title: 'La boda',
      text: '18 de octubre. Te guardamos un lugar en la mesa larga.',
    },
  ],
} satisfies Record<Locale, { id: string; label: string; title: string; text: string }[]>;

/** Línea de tiempo de cuatro capítulos con su barra de progreso fija al borde. */
export default function RailDemo({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const chapters = SAMPLE[locale];

  return (
    <div className="mkd-rail">
      <Rail label={t('rail.label')} chapters={chapters} />
      {chapters.map((chapter, index) => (
        <section
          key={chapter.id}
          id={chapter.id}
          className="mkd-rail__chapter"
          data-tone={index % 2}
          aria-labelledby={`${chapter.id}-title`}
        >
          <p className="mkd-eyebrow">{chapter.label}</p>
          <h3 id={`${chapter.id}-title`} className="mkd-display mkd-display--small">
            {chapter.title}
          </h3>
          <p className="mkd-lead">{chapter.text}</p>
        </section>
      ))}
    </div>
  );
}
