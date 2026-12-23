'use client';

import { useTranslations } from 'next-intl';
import { useCallback, type ReactNode } from 'react';

import type { EventData, LocalizedText } from '@/collections/_contract/schema';
import { ChevronDownIcon, ChevronUpIcon, PlusIcon, TrashIcon } from '@/components/studio/icons';
import { useStudio } from '@/components/studio/StudioProvider';
import { Button, cx, hintClass, TextInput } from '@/components/studio/ui';
import { withText } from '@/lib/studio/localized';

/**
 * Edita los datos del evento sobre una copia: `edit((data) => { data.date = … })`.
 * Devuelve `false` si el resultado no cumple el esquema (y entonces no se guarda).
 */
export function useEdit(): (mutate: (data: EventData) => void) => boolean {
  const { update } = useStudio();
  return useCallback(
    (mutate) =>
      update((data) => {
        const next = structuredClone(data);
        mutate(next);
        return next;
      }),
    [update],
  );
}

/** Texto opcional: vacío es "no hay" (`undefined`), no una cadena vacía. */
export const optional = (text: string): string | undefined =>
  text.trim() === '' ? undefined : text;

export function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Mueve un elemento de una lista una posición arriba (-1) o abajo (1). */
export function moveItem<T>(list: T[], index: number, direction: 1 | -1): void {
  const target = index + direction;
  if (target < 0 || target >= list.length) return;
  const [item] = list.splice(index, 1);
  if (item !== undefined) list.splice(target, 0, item);
}

interface LocalizedInputProps {
  label: ReactNode;
  value: LocalizedText | undefined;
  /** Recibe el texto por idioma ya actualizado (`undefined` si quedó vacío). */
  onChange: (next: LocalizedText | undefined) => boolean;
  /** El texto no puede quedar vacío en el idioma principal. */
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  hint?: ReactNode;
  testId?: string;
}

/** Campo para un texto del anfitrión. Aquí se escribe en el idioma principal del evento. */
export function LocalizedInput({
  label,
  value,
  onChange,
  required = false,
  multiline,
  rows,
  hint,
  testId,
}: LocalizedInputProps) {
  const t = useTranslations('Studio.details.errors');
  const { data } = useStudio();
  const locale = data.primaryLocale;
  return (
    <TextInput
      label={label}
      value={value?.[locale] ?? ''}
      lang={locale}
      multiline={multiline}
      rows={rows}
      hint={hint}
      testId={testId}
      invalidMessage={required ? t('required') : undefined}
      onChange={(text) => onChange(withText(value, locale, text))}
    />
  );
}

interface ItemCardProps {
  /** Nombre del elemento: "Lugar 2". Se usa también en los botones. */
  title: string;
  onRemove?: () => void;
  /** Con esto aparecen las flechas para subir y bajar. */
  onMove?: (direction: 1 | -1) => void;
  isFirst?: boolean;
  isLast?: boolean;
  testId?: string;
  children: ReactNode;
}

/** Tarjeta de un elemento de una lista (un lugar, un momento, una nota). */
export function ItemCard({
  title,
  onRemove,
  onMove,
  isFirst,
  isLast,
  testId,
  children,
}: ItemCardProps) {
  const t = useTranslations('Studio.details.common');
  const iconButton =
    'text-paper-2 hover:bg-paper/10 hover:text-paper inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-30';
  return (
    <div
      role="group"
      aria-label={title}
      data-testid={testId}
      className="border-line bg-ink flex flex-col gap-3 rounded-2xl border p-4"
    >
      <div className="-mt-2 -mr-2 flex items-center gap-1">
        <p className="label-caps text-muted min-w-0 flex-1 truncate">{title}</p>
        {onMove ? (
          <>
            <button
              type="button"
              className={iconButton}
              disabled={isFirst}
              aria-label={t('moveUp', { item: title })}
              onClick={() => onMove(-1)}
            >
              <ChevronUpIcon />
            </button>
            <button
              type="button"
              className={iconButton}
              disabled={isLast}
              aria-label={t('moveDown', { item: title })}
              onClick={() => onMove(1)}
            >
              <ChevronDownIcon />
            </button>
          </>
        ) : null}
        {onRemove ? (
          <button
            type="button"
            className={cx(iconButton, 'hover:text-[#ffb4a6]')}
            aria-label={t('removeItem', { item: title })}
            data-testid={testId ? `${testId}-remove` : undefined}
            onClick={onRemove}
          >
            <TrashIcon />
          </button>
        ) : null}
      </div>
      {children}
    </div>
  );
}

interface AddButtonProps {
  label: string;
  onClick: () => void;
  /** Cuántos hay y cuántos caben: al llegar al tope el botón se apaga y lo explica. */
  count: number;
  max: number;
  testId?: string;
}

export function AddButton({ label, onClick, count, max, testId }: AddButtonProps) {
  const t = useTranslations('Studio.details.common');
  const full = count >= max;
  return (
    <div className="flex flex-col items-start gap-1.5">
      <Button onClick={onClick} disabled={full} data-testid={testId}>
        <PlusIcon />
        {label}
      </Button>
      {full ? <p className={hintClass}>{t('max', { max })}</p> : null}
    </div>
  );
}
