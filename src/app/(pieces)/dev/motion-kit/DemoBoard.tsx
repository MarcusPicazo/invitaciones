'use client';

import { Suspense, useMemo, useSyncExternalStore } from 'react';

import { demos } from '@/collections/_runtime/motion-kit/demos';
import { isMotionLevel, MOTION_LEVELS } from '@/collections/_runtime/motion-kit/levels';
import { getKitTranslator } from '@/collections/_runtime/motion-kit/messages';
import {
  MotionLevelProvider,
  MotionToggle,
  useMotionControl,
} from '@/collections/_runtime/motion-kit/MotionLevel';
import { toLocale } from '@/i18n/locales';

import '@/collections/_runtime/motion-kit/kit.css';
import './board.css';

const noopSubscribe = () => () => {};
const readSearch = () => window.location.search;

/** Tablero de `/dev/motion-kit`. Página interna: sus rótulos no se traducen. */
export function DemoBoard() {
  const search = useSyncExternalStore(noopSubscribe, readSearch, () => '');
  const query = useMemo(() => new URLSearchParams(search), [search]);
  const levelParam = query.get('level');
  const forceLevel = isMotionLevel(levelParam) ? levelParam : undefined;
  const only = query.get('only');
  const locale = toLocale(query.get('lang'));
  const control = useMotionControl({
    requested: forceLevel ?? 'cine',
    forceLevel,
    forceReduced: query.get('motion') === 'reduced',
  });
  const t = getKitTranslator(locale);
  const shown = demos.filter((demo) => !only || demo.id === only);

  return (
    <MotionLevelProvider value={control}>
      <main className="mkdev" data-level={control.level} lang={locale}>
        <header className="mkdev__bar">
          <strong>motion-kit</strong>
          <nav aria-label="Level">
            {MOTION_LEVELS.map((level) => (
              <a
                key={level}
                href={`?level=${level}${only ? `&only=${only}` : ''}&lang=${locale}`}
                aria-current={control.level === level ? 'true' : undefined}
              >
                {level}
              </a>
            ))}
          </nav>
          <MotionToggle label={t('motion.label')} on={t('motion.on')} off={t('motion.off')} />
          <output data-testid="level">{control.level}</output>
        </header>
        <nav className="mkdev__index" aria-label="Modules">
          {demos.map((demo) => (
            <a key={demo.id} href={`?only=${demo.id}&level=${control.level}&lang=${locale}`}>
              {demo.name}
            </a>
          ))}
          <a href={`?level=${control.level}&lang=${locale}`}>all</a>
        </nav>
        {shown.map(({ id, name, Demo }) => (
          <section key={id} className="mkdev__demo" data-demo={id} aria-label={name}>
            <h2>{name}</h2>
            <Suspense fallback={null}>
              <Demo locale={locale} />
            </Suspense>
          </section>
        ))}
      </main>
    </MotionLevelProvider>
  );
}
