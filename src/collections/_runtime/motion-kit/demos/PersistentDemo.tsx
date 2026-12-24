'use client';

import { useRef } from 'react';

import type { Locale } from '@/i18n/locales';

import { Persistent, type PersistentState } from '../Persistent';

import './group-c.css';

const SAMPLE = {
  en: {
    chapters: [
      {
        id: 'dawn',
        kicker: 'One',
        title: 'It starts with light',
        line: 'The sun sits where the names will be.',
      },
      {
        id: 'story',
        kicker: 'Two',
        title: 'Eleven years',
        line: 'It slips to a corner and lets the story talk.',
      },
      {
        id: 'place',
        kicker: 'Three',
        title: 'A cloister, open to the sky',
        line: 'It grows, turns ember and sinks behind the arches.',
      },
      { id: 'rsvp', kicker: 'Four', title: 'Say yes', line: 'It ends as the whole background.' },
    ],
  },
  es: {
    chapters: [
      {
        id: 'dawn',
        kicker: 'Uno',
        title: 'Empieza con luz',
        line: 'El sol se sienta donde irán los nombres.',
      },
      {
        id: 'story',
        kicker: 'Dos',
        title: 'Once años',
        line: 'Se va a una esquina y deja hablar a la historia.',
      },
      {
        id: 'place',
        kicker: 'Tres',
        title: 'Un claustro abierto al cielo',
        line: 'Crece, se vuelve brasa y baja detrás de los arcos.',
      },
      { id: 'rsvp', kicker: 'Cuatro', title: 'Di que sí', line: 'Termina siendo todo el fondo.' },
    ],
  },
} satisfies Record<Locale, unknown>;

const STATES: Record<string, PersistentState> = {
  dawn: { x: 50, y: 36, scale: 1, color: '#f2b84b' },
  story: { x: 84, y: 16, scale: 0.38, rotate: 90, color: '#e7873f' },
  place: { x: 22, y: 66, scale: 1.7, rotate: 180, color: '#d2553a' },
  rsvp: { x: 50, y: 52, scale: 5.2, rotate: 270, color: '#f6d9a6', opacity: 0.55 },
};

/** Un sol que acompaña cuatro capítulos y cambia de sitio, tamaño y color en cada uno. */
export default function PersistentDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  const output = useRef<HTMLOutputElement>(null);
  return (
    <div className="mkc-bleed mkc-ps">
      <Persistent
        states={STATES}
        onChapter={(chapter) => {
          if (output.current) output.current.textContent = chapter;
        }}
      >
        <span className="mkc-ps__sun" />
      </Persistent>
      <output ref={output} className="mkc-out mkc-ps__out" data-testid="persistent-chapter">
        dawn
      </output>
      {sample.chapters.map((chapter, index) => (
        <section
          key={chapter.id}
          className="mkc-ps__chapter"
          data-chapter={chapter.id}
          data-at={index}
        >
          <p className="mkc-kicker">{chapter.kicker}</p>
          <h3 className="mkc-title">{chapter.title}</h3>
          <p className="mkc-line">{chapter.line}</p>
        </section>
      ))}
    </div>
  );
}
