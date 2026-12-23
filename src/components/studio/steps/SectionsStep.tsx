'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

import { resolveSections, type ResolvedSection } from '@/collections/_contract/appearance';
import { useStudio } from '@/components/studio/StudioProvider';
import { Notice, cx, hintClass } from '@/components/studio/ui';

import { StepBody } from './shared-b/layout';
import {
  humanizeSectionId,
  movableNeighbor,
  moveSectionBy,
  moveSectionTo,
  sectionHasContent,
  setSectionVisible,
  toAppearanceSections,
} from './shared-b/sections.logic';

/** Ids con nombre traducido en `StudioPanel.sections.names`. */
const NAMED = [
  'hero',
  'countdown',
  'story',
  'schedule',
  'venues',
  'dressCode',
  'lodging',
  'gifts',
  'notes',
  'music',
  'gallery',
  'court',
  'closing',
  'travel',
  'voices',
  'parents',
  'godparents',
  'rsvp',
  'map',
  'video',
] as const;
type NamedSection = (typeof NAMED)[number];
const isNamed = (id: string): id is NamedSection => (NAMED as readonly string[]).includes(id);

const ICON_BUTTON =
  'text-paper-2 hover:bg-paper/10 hover:text-paper inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent';

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg
      viewBox="0 0 12 8"
      width="12"
      height="8"
      aria-hidden="true"
      className={cx(up && 'rotate-180')}
    >
      <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function Switch({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'relative h-7 w-12 shrink-0 rounded-full border transition-colors',
        checked ? 'border-gold bg-gold' : 'border-line bg-ink-3 group-hover:border-paper/40',
      )}
    >
      <span
        className={cx(
          'absolute top-1/2 size-5 -translate-y-1/2 rounded-full transition-[left,background-color]',
          checked ? 'bg-ink left-[1.45rem]' : 'bg-paper-2 left-1',
        )}
      />
    </span>
  );
}

/**
 * Paso "Secciones": qué partes muestra la página del evento y, si el diseño lo
 * permite, en qué orden. Las fijas aparecen bloqueadas. Se reordena arrastrando
 * la manija o con los botones de subir y bajar.
 */
export default function SectionsStep() {
  const t = useTranslations('StudioPanel');
  const { manifest, data, setAppearance, setStep } = useStudio();
  const reorderable = manifest.sectionsReorderable;
  const sections = resolveSections(manifest, data.appearance);

  const [dragging, setDragging] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const rows = useRef(new Map<string, HTMLLIElement>());

  const nameOf = (id: string) => (isNamed(id) ? t(`sections.names.${id}`) : humanizeSectionId(id));

  const save = (next: readonly ResolvedSection[]) =>
    setAppearance({ sections: toAppearanceSections(next) });

  const announceMove = (next: readonly ResolvedSection[], id: string) => {
    setAnnouncement(
      t('sections.moved', {
        section: nameOf(id),
        position: next.findIndex((section) => section.id === id) + 1,
        total: next.length,
      }),
    );
  };

  const moveBy = (id: string, delta: -1 | 1) => {
    const next = moveSectionBy(sections, id, delta);
    if (next === sections) return;
    save(next);
    announceMove(next, id);
  };

  // Arrastre: mientras el dedo o el cursor pasa por encima de otra sección
  // movible (más allá de su mitad), la arrastrada toma su lugar. Se escucha en
  // la ventana para no perder el gesto cuando la fila cambia de sitio.
  useEffect(() => {
    if (!dragging) return;
    const onMove = (event: PointerEvent) => {
      const from = sections.findIndex((section) => section.id === dragging);
      for (const [index, section] of sections.entries()) {
        if (section.fixed || section.id === dragging) continue;
        const box = rows.current.get(section.id)?.getBoundingClientRect();
        if (!box || event.clientY < box.top || event.clientY > box.bottom) continue;
        const middle = box.top + box.height / 2;
        const crossed = index > from ? event.clientY > middle : event.clientY < middle;
        if (!crossed) return;
        const next = moveSectionTo(sections, dragging, section.id);
        if (next !== sections) setAppearance({ sections: toAppearanceSections(next) });
        return;
      }
    };
    const onEnd = () => setDragging(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [dragging, sections, setAppearance]);

  const startDrag = (event: ReactPointerEvent<HTMLSpanElement>, id: string) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    setDragging(id);
  };

  return (
    <StepBody testId="studio-step-sections">
      {reorderable ? (
        <p className={hintClass} data-testid="sections-reorder-hint">
          {t('sections.reorderHint')}
        </p>
      ) : (
        <Notice testId="sections-order-fixed">{t('sections.orderFixed')}</Notice>
      )}

      <ul
        aria-label={t('sections.listLabel')}
        data-testid="sections-list"
        className={cx('border-line flex flex-col border-b', dragging && 'select-none')}
      >
        {sections.map((section) => {
          const name = nameOf(section.id);
          const movable = reorderable && !section.fixed;
          const empty = section.visible && !section.fixed && !sectionHasContent(section.id, data);
          const status = section.fixed
            ? t('sections.fixed')
            : !section.visible
              ? t('sections.hidden')
              : null;
          return (
            <li
              key={section.id}
              ref={(node) => {
                if (node) rows.current.set(section.id, node);
                else rows.current.delete(section.id);
              }}
              data-testid={`section-row-${section.id}`}
              data-visible={section.visible ? 'true' : 'false'}
              data-fixed={section.fixed ? 'true' : undefined}
              className={cx(
                'border-line flex flex-col border-t py-1.5 transition-colors',
                dragging === section.id && 'bg-gold/10',
              )}
            >
              <div className="flex min-h-11 items-center gap-1">
                {reorderable ? (
                  movable ? (
                    <span
                      aria-hidden="true"
                      title={t('sections.drag', { section: name })}
                      data-testid={`section-grip-${section.id}`}
                      onPointerDown={(event) => startDrag(event, section.id)}
                      className={cx(
                        'text-muted hover:text-paper inline-flex size-11 shrink-0 touch-none items-center justify-center rounded-full',
                        dragging === section.id ? 'text-gold-2 cursor-grabbing' : 'cursor-grab',
                      )}
                    >
                      <svg viewBox="0 0 12 16" width="12" height="16">
                        {[3, 8, 13].flatMap((y) =>
                          [3, 9].map((x) => (
                            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="currentColor" />
                          )),
                        )}
                      </svg>
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="text-muted inline-flex size-11 shrink-0 items-center justify-center"
                    >
                      <Lock />
                    </span>
                  )
                ) : null}

                {section.fixed ? (
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-3 py-1">
                    <span className="flex min-w-0 flex-col">
                      <span className="text-paper text-base leading-snug">{name}</span>
                      <span className="text-muted text-sm leading-snug">
                        {t('sections.fixedHint')}
                      </span>
                    </span>
                    {reorderable ? null : (
                      <span
                        aria-hidden="true"
                        className="text-muted inline-flex w-12 shrink-0 justify-center"
                      >
                        <Lock />
                      </span>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={section.visible}
                    aria-label={t('sections.show', { section: name })}
                    data-testid={`section-toggle-${section.id}`}
                    onClick={() => save(setSectionVisible(sections, section.id, !section.visible))}
                    className="group flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 rounded-xl py-1 text-left"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span
                        className={cx(
                          'text-base leading-snug transition-colors',
                          section.visible ? 'text-paper' : 'text-muted',
                        )}
                      >
                        {name}
                      </span>
                      {status ? (
                        <span className="text-muted text-sm leading-snug">{status}</span>
                      ) : null}
                    </span>
                    <Switch checked={section.visible} />
                  </button>
                )}

                {movable ? (
                  <>
                    <button
                      type="button"
                      aria-label={t('sections.moveUp', { section: name })}
                      disabled={!movableNeighbor(sections, section.id, -1)}
                      onClick={() => moveBy(section.id, -1)}
                      data-testid={`section-up-${section.id}`}
                      className={ICON_BUTTON}
                    >
                      <Arrow up />
                    </button>
                    <button
                      type="button"
                      aria-label={t('sections.moveDown', { section: name })}
                      disabled={!movableNeighbor(sections, section.id, 1)}
                      onClick={() => moveBy(section.id, 1)}
                      data-testid={`section-down-${section.id}`}
                      className={ICON_BUTTON}
                    >
                      <Arrow />
                    </button>
                  </>
                ) : null}
              </div>

              {empty ? (
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  data-testid={`section-empty-${section.id}`}
                  className={cx(
                    'text-muted group flex min-h-11 cursor-pointer items-center rounded-xl pb-1 text-left text-sm leading-snug',
                    reorderable && 'pl-12',
                  )}
                >
                  <span>
                    {t('sections.empty')}
                    {' · '}
                    <span className="text-gold-2 group-hover:text-gold underline underline-offset-4">
                      {t('sections.emptyAction')}
                    </span>
                  </span>
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>

      <p role="status" className="sr-only" data-testid="sections-status">
        {announcement}
      </p>
    </StepBody>
  );
}

function Lock() {
  return (
    <svg viewBox="0 0 14 16" width="14" height="16">
      <rect
        x="1.5"
        y="7"
        width="11"
        height="7.5"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M4 7V4.8a3 3 0 0 1 6 0V7" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
