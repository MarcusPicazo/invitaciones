'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AlertIcon, ArrowIcon, CheckIcon, LinkIcon } from '@/components/studio/icons';
import { useStudio } from '@/components/studio/StudioProvider';
import {
  Button,
  buttonVariants,
  ConfirmDialog,
  controlClass,
  cx,
  hintClass,
  Notice,
} from '@/components/studio/ui';
import { localeNames, type Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';
import type { ChecklistItem } from '@/lib/studio/types';

import { Block, StepBody } from './shared-b/layout';

type FieldDetail = 'sample' | 'date' | 'venues' | 'rsvpDeadline';
const FIELD_DETAILS: readonly string[] = ['sample', 'date', 'venues', 'rsvpDeadline'];

/**
 * Paso 9: lo que falta para publicar (con enlace al paso que lo resuelve), el
 * enlace de vista previa y el botón Publicar, que hoy lleva a la página de precio.
 */
export default function ReviewStep() {
  const t = useTranslations('Studio.review');
  const tSteps = useTranslations('Studio.steps');
  const { checklist, setStep, createShareUrl, shareUrl, reset } = useStudio();
  const [link, setLink] = useState<{ url: string; copied: boolean } | null>(null);
  const [resetting, setResetting] = useState(false);

  const blocking = checklist.filter((item) => item.blocking);
  const suggestions = checklist.filter((item) => !item.blocking);

  const describe = (item: ChecklistItem): string => {
    if (item.kind === 'required-media') return t('items.media', { slot: item.detail ?? '' });
    if (item.kind === 'contrast') return t('items.contrast', { color: item.detail ?? '' });
    if (item.kind === 'translation') {
      const locale = item.id.split(':')[1] as Locale;
      return t('items.translation', {
        count: Number(item.detail ?? 0),
        language: localeNames[locale] ?? '',
      });
    }
    const detail = FIELD_DETAILS.includes(item.detail ?? '')
      ? (item.detail as FieldDetail)
      : 'sample';
    return t(`items.${detail}`);
  };

  const copyLink = async () => {
    const url = await createShareUrl().catch(() => shareUrl());
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      // Sin permiso para el portapapeles: el enlace queda a la vista para copiarlo a mano.
    }
    setLink({ url, copied });
  };

  const list = (items: ChecklistItem[], tone: 'blocking' | 'suggestion') => (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li
          key={item.id}
          data-testid={`studio-check-${item.id}`}
          data-blocking={item.blocking ? 'true' : 'false'}
          className="border-line bg-ink flex items-center gap-3 rounded-2xl border py-2 pr-2 pl-4"
        >
          <AlertIcon className={cx('shrink-0', tone === 'blocking' ? 'text-gold' : 'text-muted')} />
          <p className="text-paper min-w-0 flex-1 text-sm leading-snug">{describe(item)}</p>
          <button
            type="button"
            onClick={() => setStep(item.step)}
            data-testid={`studio-check-${item.id}-go`}
            className={cx(buttonVariants.ghost, 'text-gold shrink-0 px-3')}
          >
            <span className="sr-only sm:not-sr-only">
              {t('goTo', { step: tSteps(`${item.step}.tab`) })}
            </span>
            <ArrowIcon />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <StepBody testId="step-review">
      {blocking.length === 0 ? (
        <Notice tone="success" testId="studio-review-ready">
          <span className="inline-flex items-center gap-2">
            <CheckIcon />
            {t('ready')}
          </span>
        </Notice>
      ) : (
        <Block title={t('pending')} aside={String(blocking.length)} testId="studio-review-pending">
          {list(blocking, 'blocking')}
        </Block>
      )}

      {suggestions.length > 0 ? (
        <Block title={t('suggestions')} testId="studio-review-suggestions">
          {list(suggestions, 'suggestion')}
        </Block>
      ) : null}

      <Block title={t('share.title')} lede={t('share.text')}>
        <Button
          onClick={() => void copyLink()}
          className="self-start"
          data-testid="studio-share-copy"
        >
          <LinkIcon />
          {t('share.copy')}
        </Button>
        {link ? (
          <div className="flex flex-col gap-2">
            <p
              className={link.copied ? 'text-sm text-[#cdebd3]' : hintClass}
              role="status"
              data-testid="studio-share-status"
            >
              {link.copied ? t('share.copied') : t('share.manual')}
            </p>
            <input
              readOnly
              value={link.url}
              aria-label={t('share.linkLabel')}
              data-testid="studio-share-link"
              onFocus={(event) => event.currentTarget.select()}
              className={cx(controlClass, 'text-muted text-sm')}
            />
          </div>
        ) : null}
      </Block>

      <Block title={t('publish.title')} lede={t('publish.text')}>
        <div className="flex flex-col items-start gap-2">
          <Link href="/precios" className={buttonVariants.primary} data-testid="studio-publish">
            {t('publish.button')}
            <ArrowIcon />
          </Link>
          <p className={hintClass} data-testid="studio-publish-note">
            {t('publish.note')}
          </p>
        </div>
      </Block>

      <div className="border-line border-t pt-5">
        <Button variant="danger" onClick={() => setResetting(true)} data-testid="studio-reset">
          {t('reset.button')}
        </Button>
      </div>

      <ConfirmDialog
        open={resetting}
        title={t('reset.title')}
        confirmLabel={t('reset.confirm')}
        cancelLabel={t('reset.cancel')}
        confirmVariant="danger"
        onConfirm={() => {
          setResetting(false);
          void reset();
        }}
        onCancel={() => setResetting(false)}
        testId="studio-reset-confirm"
      >
        <p>{t('reset.body')}</p>
      </ConfirmDialog>
    </StepBody>
  );
}
