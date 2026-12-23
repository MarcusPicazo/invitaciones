'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { mediaLabel, mediaLostOnSwitch } from '@/collections/_contract/appearance';
import {
  getCollection,
  listCollections,
  type CollectionSlug,
} from '@/collections/_contract/registry';
import { EVENT_TYPES, type EventType } from '@/collections/_contract/schema';
import { STYLE_TAGS, type CollectionManifest, type StyleTag } from '@/collections/_contract/types';
import { CheckIcon } from '@/components/studio/icons';
import type { Locale } from '@/i18n/locales';
import { useStudio } from '@/components/studio/StudioProvider';
import { Button, ConfirmDialog, cx, Notice } from '@/components/studio/ui';

import { StepBody } from './shared-b/layout';

interface ChipsProps<T extends string> {
  label: string;
  allLabel: string;
  value: T | null;
  options: readonly { value: T; label: string }[];
  onChange: (value: T | null) => void;
  testId: string;
}

/** Filtro de una sola opción, con "Todas" al principio. */
function Chips<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
  testId,
}: ChipsProps<T>) {
  const chip = (id: T | null, text: string) => {
    const active = value === id;
    return (
      <button
        key={id ?? 'all'}
        type="button"
        aria-pressed={active}
        data-testid={`${testId}-${id ?? 'all'}`}
        onClick={() => onChange(id)}
        className={cx(
          'min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors',
          active
            ? 'border-paper bg-paper text-ink'
            : 'border-line text-paper-2 hover:border-gold hover:text-gold-2',
        )}
      >
        {text}
      </button>
    );
  };
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-paper-2 text-sm font-medium">{label}</span>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {chip(null, allLabel)}
        {options.map((option) => chip(option.value, option.label))}
      </div>
    </div>
  );
}

/** Paso 1: elegir colección. Cambiarla conserva los datos del evento. */
export default function CollectionStep() {
  const t = useTranslations('Studio.collection');
  const tTypes = useTranslations('EventTypes');
  const tPieces = useTranslations('Pieces');
  const { draft, data, manifest: current, uiLocale, setCollection } = useStudio();

  const all = useMemo(() => listCollections(), []);
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [style, setStyle] = useState<StyleTag | null>(null);
  const [pending, setPending] = useState<{ slug: CollectionSlug; lost: string[] } | null>(null);
  const [switched, setSwitched] = useState<string | null>(null);

  // Solo se ofrecen los filtros que alguna colección cumple.
  const eventOptions = EVENT_TYPES.filter((type) =>
    all.some((manifest) => manifest.eventTypes.includes(type)),
  ).map((type) => ({ value: type, label: tTypes(type) }));
  const styleOptions = STYLE_TAGS.filter((tag) =>
    all.some((manifest) => manifest.style.includes(tag)),
  ).map((tag) => ({ value: tag, label: t(`styles.${tag}`) }));

  const visible = all.filter(
    (manifest) =>
      (!eventType || manifest.eventTypes.includes(eventType)) &&
      (!style || manifest.style.includes(style)),
  );

  const apply = (slug: CollectionSlug) => {
    setCollection(slug);
    setPending(null);
    setSwitched(getCollection(slug).manifest.name[uiLocale]);
  };

  const choose = (slug: CollectionSlug) => {
    if (slug === draft.collection) return;
    const lost = mediaLostOnSwitch(getCollection(slug).manifest, data.appearance);
    if (lost.length > 0) setPending({ slug, lost });
    else apply(slug);
  };

  const slotName = (slotId: string) =>
    current.mediaSlots.find((slot) => slot.id === slotId)?.label[uiLocale] ?? slotId;
  const pendingName = pending ? getCollection(pending.slug).manifest.name[uiLocale] : '';

  return (
    <StepBody testId="step-collection">
      {all.length > 1 ? (
        <div className="flex flex-col gap-4">
          {eventOptions.length > 1 ? (
            <Chips
              label={t('filterEvent')}
              allLabel={t('all')}
              value={eventType}
              options={eventOptions}
              onChange={setEventType}
              testId="studio-filter-event"
            />
          ) : null}
          {styleOptions.length > 1 ? (
            <Chips
              label={t('filterStyle')}
              allLabel={t('all')}
              value={style}
              options={styleOptions}
              onChange={setStyle}
              testId="studio-filter-style"
            />
          ) : null}
        </div>
      ) : null}

      <p className="text-muted text-sm" role="status" data-testid="studio-collection-count">
        {t('count', { count: visible.length })}
      </p>

      {switched ? (
        <Notice tone="success" live testId="studio-collection-switched">
          {t('switched', { collection: switched })}
        </Notice>
      ) : null}

      {visible.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {visible.map((manifest) => (
            <li key={manifest.slug}>
              <CollectionCard
                manifest={manifest}
                selected={manifest.slug === draft.collection}
                onUse={() => choose(manifest.slug as CollectionSlug)}
                labels={{
                  use: t('use', { collection: manifest.name[uiLocale] }),
                  selected: t('selected'),
                  peek: t('peek'),
                  media: t(`media.${mediaLabel(manifest)}`),
                  types: manifest.eventTypes.map((type) => tTypes(type)).join(' · '),
                  styles: manifest.style.map((tag) => t(`styles.${tag}`)).join(' · '),
                  alt: (piece) =>
                    t('thumbnailAlt', {
                      collection: manifest.name[uiLocale],
                      piece: tPieces(piece),
                    }),
                }}
                locale={uiLocale}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-paper-2">{t('empty')}</p>
          <Button
            onClick={() => {
              setEventType(null);
              setStyle(null);
            }}
          >
            {t('clear')}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={t('confirm.title', { collection: pendingName })}
        confirmLabel={t('confirm.confirm')}
        cancelLabel={t('confirm.cancel', { current: current.name[uiLocale] })}
        confirmVariant="danger"
        onConfirm={() => pending && apply(pending.slug)}
        onCancel={() => setPending(null)}
        testId="studio-collection-confirm"
      >
        <p>{t('confirm.body', { collection: pendingName })}</p>
        <ul className="text-paper list-disc pl-5">
          {pending?.lost.map((slotId) => (
            <li key={slotId}>{slotName(slotId)}</li>
          ))}
        </ul>
      </ConfirmDialog>
    </StepBody>
  );
}

interface CollectionCardProps {
  manifest: CollectionManifest;
  selected: boolean;
  onUse: () => void;
  locale: Locale;
  labels: {
    use: string;
    selected: string;
    peek: string;
    media: string;
    types: string;
    styles: string;
    alt: (piece: 'invitation' | 'site') => string;
  };
}

/**
 * Tarjeta de una colección. La miniatura cambia con un fundido entre la
 * invitación y la página del evento al pasar el cursor, al enfocarla o al tocarla.
 */
function CollectionCard({ manifest, selected, onUse, locale, labels }: CollectionCardProps) {
  const [flipped, setFlipped] = useState(false);
  const invitation = manifest.thumbnails[locale].invitation;
  const site = manifest.thumbnails[locale].site;
  const [dark, , accent] = manifest.palettes[0]?.swatches ?? [];

  return (
    <article
      data-testid={`studio-collection-${manifest.slug}`}
      data-selected={selected ? 'true' : 'false'}
      className={cx(
        'group bg-ink flex gap-4 overflow-hidden rounded-3xl border p-3 transition-colors',
        selected ? 'border-gold' : 'border-line hover:border-paper/40',
      )}
    >
      <button
        type="button"
        aria-label={labels.peek}
        aria-pressed={site ? flipped : undefined}
        disabled={!site}
        onClick={() => setFlipped((now) => !now)}
        className="relative aspect-[9/16] w-28 shrink-0 cursor-pointer overflow-hidden rounded-2xl disabled:cursor-default"
        style={{
          background: `radial-gradient(120% 90% at 50% 0%, ${accent ?? '#e3b04b'}33, transparent 70%), ${dark ?? '#171311'}`,
        }}
      >
        {invitation ? (
          <Image
            src={invitation.src}
            width={invitation.width}
            height={invitation.height}
            alt={labels.alt('invitation')}
            sizes="112px"
            placeholder={invitation.blurDataURL ? 'blur' : 'empty'}
            blurDataURL={invitation.blurDataURL}
            className="absolute inset-0 size-full object-cover object-top"
          />
        ) : null}
        {site ? (
          <Image
            src={site.src}
            width={site.width}
            height={site.height}
            alt={labels.alt('site')}
            sizes="112px"
            className={cx(
              'absolute inset-0 size-full object-cover object-top transition-opacity duration-500 group-focus-within:opacity-100 group-hover:opacity-100',
              flipped ? 'opacity-100' : 'opacity-0',
            )}
          />
        ) : null}
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-1">
        <p className="label-caps text-muted">{labels.types}</p>
        <h3 className="font-display text-2xl leading-none tracking-tight italic">
          {manifest.name[locale]}
        </h3>
        <p className="text-paper-2 text-sm leading-snug">{manifest.tagline[locale]}</p>
        <p className="text-muted text-xs leading-snug">
          {labels.styles} · {labels.media}
        </p>
        <div className="mt-auto pt-2">
          {selected ? (
            <p
              className="text-gold-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium"
              data-testid={`studio-collection-${manifest.slug}-selected`}
            >
              <CheckIcon />
              {labels.selected}
            </p>
          ) : (
            <Button
              variant="primary"
              compact
              onClick={onUse}
              data-testid={`studio-collection-${manifest.slug}-use`}
              className="max-w-full"
            >
              <span className="truncate">{labels.use}</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
