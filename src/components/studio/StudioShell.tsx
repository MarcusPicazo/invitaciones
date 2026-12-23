'use client';

import { useTranslations } from 'next-intl';
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

import { STUDIO_STEPS } from '@/lib/studio/types';

import { DESKTOP_QUERY, useElementSize, useMediaQuery } from './hooks';
import { ArrowIcon, ChevronDownIcon, ChevronUpIcon } from './icons';
import { PreviewPane } from './preview/PreviewPane';
import { PANEL_ID, StepTabs, tabId } from './StepTabs';
import { preloadSteps, stepComponents } from './steps';
import { StudioHeader } from './StudioHeader';
import { useStudio } from './StudioProvider';
import { Button, cx } from './ui';

/** Alturas de la hoja de controles en el celular. */
const SHEET_SIZES = ['peek', 'half', 'full'] as const;
type SheetSize = (typeof SHEET_SIZES)[number];

/** Alto de la hoja asomada: el asa y la fila de pestañas. */
const PEEK_HEIGHT = 112;

function sheetHeight(size: SheetSize, area: number): number {
  if (size === 'full') return area;
  if (size === 'half') return Math.max(PEEK_HEIGHT, Math.round(area * 0.54));
  return Math.min(PEEK_HEIGHT, area);
}

/**
 * Armazón del Estudio. En pantallas anchas: panel de controles a la izquierda
 * (380 px) y vista previa a la derecha. En el celular: vista previa arriba y
 * los controles en una hoja deslizable con tres alturas.
 */
export function StudioShell() {
  const t = useTranslations('Studio');
  const { ready, step, setStep } = useStudio();
  const wide = useMediaQuery(DESKTOP_QUERY);

  const area = useRef<HTMLDivElement>(null);
  const areaSize = useElementSize(area);
  const [sheet, setSheet] = useState<SheetSize>('half');
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const drag = useRef<{ startY: number; startHeight: number; moved: boolean } | null>(null);

  const areaHeight = areaSize?.height ?? 0;
  const sheetPx = dragHeight ?? sheetHeight(sheet, areaHeight);
  const measured = areaSize !== null;

  const index = STUDIO_STEPS.indexOf(step);
  const previous = STUDIO_STEPS[index - 1];
  const next = STUDIO_STEPS[index + 1];
  const Step = stepComponents[step];

  // Los demás pasos se descargan en un rato libre: cambiar de pestaña no espera.
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(preloadSteps, 1200);
    return () => window.clearTimeout(timer);
  }, [ready]);

  // Al cambiar de paso, el contenido empieza arriba.
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [step]);

  const resize = (direction: 1 | -1) => {
    const at = SHEET_SIZES.indexOf(sheet);
    const target = SHEET_SIZES[Math.min(SHEET_SIZES.length - 1, Math.max(0, at + direction))];
    if (target) setSheet(target);
  };

  const onHandleDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { startY: event.clientY, startHeight: sheetPx, moved: false };
  };
  const onHandleMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state) return;
    const delta = state.startY - event.clientY;
    if (Math.abs(delta) > 6) state.moved = true;
    if (!state.moved) return;
    setDragHeight(
      Math.min(areaHeight, Math.max(Math.min(PEEK_HEIGHT, areaHeight), state.startHeight + delta)),
    );
  };
  const onHandleUp = () => {
    const state = drag.current;
    drag.current = null;
    if (!state) return;
    if (!state.moved || dragHeight === null) {
      // Un toque sin arrastrar: alterna entre asomada y media.
      setDragHeight(null);
      setSheet((current) => (current === 'peek' ? 'half' : 'peek'));
      return;
    }
    // Se queda en la altura más cercana de las tres.
    const nearest = SHEET_SIZES.reduce((best, size) =>
      Math.abs(sheetHeight(size, areaHeight) - dragHeight) <
      Math.abs(sheetHeight(best, areaHeight) - dragHeight)
        ? size
        : best,
    );
    setDragHeight(null);
    setSheet(nearest);
  };
  const onHandleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowUp') resize(1);
    else if (event.key === 'ArrowDown') resize(-1);
    else if (event.key === 'Home') setSheet('peek');
    else if (event.key === 'End') setSheet('full');
    else return;
    event.preventDefault();
  };

  const collapsed = !wide && sheet === 'peek' && dragHeight === null;

  return (
    <div
      className="bg-ink text-paper flex h-dvh min-h-0 flex-col overflow-hidden"
      data-testid="studio"
      data-ready={ready ? 'true' : 'false'}
      data-step={step}
      data-sheet={sheet}
    >
      <h1 className="sr-only">{t('title')}</h1>
      <StudioHeader />

      <div
        ref={area}
        className="relative min-h-0 flex-1 lg:grid lg:grid-cols-[380px_minmax(0,1fr)]"
      >
        {/* Vista previa: arriba en el celular, a la derecha en pantallas anchas. */}
        <div
          className="absolute inset-x-0 top-0 bottom-[54%] lg:static lg:order-2 lg:min-h-0"
          style={!wide && measured ? { bottom: sheetPx } : undefined}
        >
          <PreviewPane wide={wide} hiddenHeight={wide ? 0 : Math.max(0, sheetPx - PEEK_HEIGHT)} />
        </div>

        {/* Controles: hoja deslizable en el celular, columna en pantallas anchas. */}
        <aside
          aria-label={t('sheet.label')}
          data-testid="studio-sheet"
          className="border-line bg-ink-2 absolute inset-x-0 bottom-0 z-20 flex h-[54%] min-h-0 flex-col rounded-t-3xl border-t shadow-[0_-20px_50px_-20px_rgb(0_0_0/0.8)] lg:static lg:order-1 lg:h-auto lg:rounded-none lg:border-t-0 lg:border-r lg:shadow-none"
          style={!wide && measured ? { height: sheetPx } : undefined}
        >
          <div className="flex shrink-0 items-center px-2 lg:hidden">
            <button
              type="button"
              onClick={() => resize(-1)}
              disabled={sheet === 'peek'}
              aria-label={t('sheet.smaller')}
              data-testid="studio-sheet-smaller"
              className="text-paper-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full disabled:opacity-30"
            >
              <ChevronDownIcon />
            </button>
            <div
              role="slider"
              tabIndex={0}
              aria-label={t('sheet.handle')}
              aria-orientation="vertical"
              aria-valuemin={0}
              aria-valuemax={SHEET_SIZES.length - 1}
              aria-valuenow={SHEET_SIZES.indexOf(sheet)}
              aria-valuetext={t(`sheet.sizes.${sheet}`)}
              data-testid="studio-sheet-handle"
              onPointerDown={onHandleDown}
              onPointerMove={onHandleMove}
              onPointerUp={onHandleUp}
              onPointerCancel={onHandleUp}
              onKeyDown={onHandleKey}
              className="flex h-11 flex-1 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
            >
              <span className="bg-paper/35 h-1.5 w-12 rounded-full" />
            </div>
            <button
              type="button"
              onClick={() => resize(1)}
              disabled={sheet === 'full'}
              aria-label={t('sheet.bigger')}
              data-testid="studio-sheet-bigger"
              className="text-paper-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full disabled:opacity-30"
            >
              <ChevronUpIcon />
            </button>
          </div>

          <div className="shrink-0 lg:pt-4">
            <StepTabs />
          </div>

          <div
            ref={body}
            role="tabpanel"
            id={PANEL_ID}
            aria-labelledby={tabId(step)}
            tabIndex={0}
            inert={collapsed}
            data-testid="studio-panel"
            data-step={step}
            className={cx(
              'border-line min-h-0 flex-1 overflow-y-auto overscroll-contain border-t px-5 pt-5 pb-8',
              // Asomada, la hoja solo enseña las pestañas.
              collapsed && 'hidden',
            )}
          >
            <header className="mb-6 flex flex-col gap-1.5">
              <p className="label-caps text-gold">
                {step === 'guide'
                  ? t('steps.optional')
                  : t('steps.position', { current: index, total: STUDIO_STEPS.length - 1 })}
              </p>
              <h2
                className="font-display text-[1.75rem] leading-none tracking-tight"
                data-testid="studio-step-title"
              >
                {t(`steps.${step}.title`)}
              </h2>
              <p className="text-paper-2 text-[0.95rem] leading-snug">{t(`steps.${step}.intro`)}</p>
            </header>
            {ready ? (
              // Cada paso se descarga aparte: mientras llega, solo espera este hueco.
              <Suspense fallback={<p className="text-muted text-sm">{t('loadingStep')}</p>}>
                <div key={step} className="studio-fade flex flex-col gap-5">
                  <Step />
                </div>
              </Suspense>
            ) : (
              <p className="text-muted text-sm" role="status">
                {t('loading')}
              </p>
            )}
          </div>

          <nav
            aria-label={t('steps.nav')}
            inert={collapsed}
            className={cx(
              'border-line bg-ink-2 flex shrink-0 items-center justify-between gap-3 border-t px-4 py-3',
              collapsed && 'hidden',
            )}
          >
            <Button
              variant="ghost"
              disabled={!previous}
              onClick={() => previous && setStep(previous)}
              data-testid="studio-prev"
            >
              <ArrowIcon className="rotate-180" />
              {t('steps.previous')}
            </Button>
            <Button
              variant={next ? 'primary' : 'ghost'}
              disabled={!next}
              onClick={() => next && setStep(next)}
              data-testid="studio-next"
            >
              {t('steps.next')}
              <ArrowIcon />
            </Button>
          </nav>
        </aside>
      </div>
    </div>
  );
}
