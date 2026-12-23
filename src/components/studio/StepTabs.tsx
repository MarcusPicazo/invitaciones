'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, type KeyboardEvent } from 'react';

import { STUDIO_STEPS, type StudioStep } from '@/lib/studio/types';

import { useStudio } from './StudioProvider';
import { cx } from './ui';

export const tabId = (step: StudioStep): string => `studio-tab-${step}`;
export const PANEL_ID = 'studio-panel';

/**
 * Pestañas de los diez pasos (patrón "tablist"): se entra con Tab, se recorre
 * con las flechas, Inicio y Fin, y el paso se abre al llegar a su pestaña.
 */
export function StepTabs() {
  const t = useTranslations('Studio.steps');
  const { step, setStep, checklist } = useStudio();
  const list = useRef<HTMLDivElement>(null);
  const blocking = checklist.filter((item) => item.blocking).length;

  // La pestaña abierta siempre queda a la vista dentro de la fila.
  useEffect(() => {
    const row = list.current;
    const tab = row?.querySelector<HTMLElement>(`#${tabId(step)}`);
    if (!row || !tab) return;
    const target = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, target) });
  }, [step]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = STUDIO_STEPS.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % STUDIO_STEPS.length
        : event.key === 'ArrowLeft'
          ? (index + last) % STUDIO_STEPS.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1;
    const target = STUDIO_STEPS[next];
    if (!target) return;
    event.preventDefault();
    setStep(target);
    list.current?.querySelector<HTMLElement>(`#${tabId(target)}`)?.focus();
  };

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={t('label')}
      data-testid="studio-tabs"
      className="flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto px-4 pb-3 [&::-webkit-scrollbar]:hidden"
    >
      {STUDIO_STEPS.map((id, index) => {
        const selected = id === step;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={tabId(id)}
            aria-selected={selected}
            aria-controls={PANEL_ID}
            tabIndex={selected ? 0 : -1}
            data-testid={tabId(id)}
            onClick={() => setStep(id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cx(
              'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors',
              selected
                ? 'border-paper bg-paper text-ink'
                : 'border-line text-paper-2 hover:border-gold hover:text-gold-2',
            )}
          >
            <span
              aria-hidden="true"
              className={cx('text-xs tabular-nums', selected ? 'text-ink/60' : 'text-muted')}
            >
              {id === 'guide' ? '✦' : index}
            </span>
            {t(`${id}.tab`)}
            {id === 'review' && blocking > 0 ? (
              <span
                className={cx(
                  'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs tabular-nums',
                  selected ? 'bg-ink text-paper' : 'bg-gold text-ink',
                )}
              >
                <span className="sr-only">{t('pending', { count: blocking })}</span>
                <span aria-hidden="true">{blocking}</span>
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
