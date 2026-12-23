'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { pickText } from '@/collections/_contract/text';
import { BrandMark } from '@/components/site/BrandMark';
import { brand } from '@/config/brand';
import { localeNames, locales } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';

import { DownloadIcon, UploadIcon } from './icons';
import { useStudio, useStudioShell } from './StudioProvider';
import { buttonVariants, cx } from './ui';

type Message = { tone: 'ok' | 'error'; text: string };

/** Nombre de archivo seguro a partir del título del evento. */
function fileSlug(title: string): string {
  const slug = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'draft';
}

/**
 * Encabezado mínimo del Estudio: la marca (lleva al inicio), el nombre del
 * evento, el estado del guardado y Exportar / Importar.
 */
export function StudioHeader() {
  const t = useTranslations('Studio.header');
  const { ready, draft, data, uiLocale, saveState, exportDraft, importDraft } = useStudio();
  const { replaced, restorePrevious, dismissReplaced } = useStudioShell();
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<Message | null>(null);

  const title = pickText(data.title, data.primaryLocale, data.primaryLocale) || t('untitled');

  // El aviso se retira solo; un error se queda un poco más.
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), message.tone === 'error' ? 9000 : 6000);
    return () => window.clearTimeout(timer);
  }, [message]);

  const onExport = () => {
    const blob = new Blob([exportDraft()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${brand.name.toLowerCase()}-${fileSlug(title)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    setMessage({ tone: 'ok', text: t('exported') });
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    // Un borrador pesa unos pocos KB: algo mucho mayor no es un borrador.
    if (file.size > 5_000_000) {
      setMessage({ tone: 'error', text: t('importError.invalid') });
      return;
    }
    const text = await file.text().catch(() => null);
    const result = text === null ? ({ ok: false, error: 'not-json' } as const) : importDraft(text);
    setMessage(
      result.ok
        ? { tone: 'ok', text: t('imported') }
        : { tone: 'error', text: t(`importError.${result.error}`) },
    );
  };

  const actionClass = cx(buttonVariants.ghost, 'min-w-11 px-2.5 sm:px-4');

  return (
    <header className="border-line bg-ink relative z-30 shrink-0 border-b">
      <div className="flex min-h-14 items-center gap-1 px-2 sm:gap-3 sm:px-4">
        <Link
          href="/"
          aria-label={t('home', { brand: brand.name })}
          data-testid="studio-home"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center"
        >
          <BrandMark className="[&>span]:hidden sm:[&>span]:inline" />
        </Link>

        <div className="border-line flex min-w-0 flex-1 flex-col justify-center pl-2 sm:border-l sm:pl-4">
          <p
            className="font-display truncate text-lg leading-tight"
            data-testid="studio-title"
            lang={data.primaryLocale}
          >
            {ready ? title : '\u00a0'}
          </p>
          <p
            className={cx(
              'truncate text-xs leading-tight',
              saveState === 'error' ? 'text-[#ffb4a6]' : 'text-muted',
            )}
            data-testid="studio-save-state"
            data-state={ready ? saveState : 'loading'}
            role="status"
          >
            {ready ? t(`save.${saveState}`) : t('save.loading')}
          </p>
        </div>

        <button
          type="button"
          className={actionClass}
          disabled={!ready}
          onClick={onExport}
          data-testid="studio-export"
          aria-label={t('exportLong')}
        >
          <DownloadIcon />
          <span className="hidden sm:inline">{t('export')}</span>
        </button>
        <button
          type="button"
          className={actionClass}
          disabled={!ready}
          onClick={() => input.current?.click()}
          data-testid="studio-import"
          aria-label={t('importLong')}
        >
          <UploadIcon />
          <span className="hidden sm:inline">{t('import')}</span>
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          data-testid="studio-import-input"
          onChange={(event) => {
            void onImport(event.target.files?.[0]);
            // Permite elegir el mismo archivo dos veces seguidas.
            event.target.value = '';
          }}
        />

        <nav
          aria-label={t('language')}
          className="border-line flex shrink-0 rounded-full border p-0.5"
        >
          {locales.map((locale) => {
            const active = locale === uiLocale;
            return (
              <Link
                key={locale}
                href={{
                  pathname: '/estudio/[collection]',
                  params: { collection: draft.collection },
                }}
                locale={locale}
                hrefLang={locale}
                aria-current={active ? 'true' : undefined}
                data-testid={`studio-ui-locale-${locale}`}
                className={cx(
                  'label-caps min-h-10 min-w-10 items-center justify-center rounded-full px-2 transition-colors',
                  // En el celular solo se ve el idioma al que se puede cambiar.
                  active
                    ? 'bg-paper text-ink hidden sm:inline-flex'
                    : 'text-paper hover:text-gold-2 inline-flex',
                )}
              >
                {locale.toUpperCase()}
                <span className="sr-only">
                  {' · '}
                  <span lang={locale}>{localeNames[locale]}</span>
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {replaced ? (
        <div
          className="border-line bg-ink-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t px-4 py-2 text-sm"
          role="status"
          data-testid="studio-replaced"
        >
          <p className="text-paper-2 min-w-0 flex-1">{t(`replaced.${replaced}`)}</p>
          <button
            type="button"
            className="text-gold hover:text-gold-2 min-h-11 cursor-pointer underline underline-offset-4"
            onClick={restorePrevious}
            data-testid="studio-restore"
          >
            {t('replaced.restore')}
          </button>
          <button
            type="button"
            className="text-muted hover:text-paper min-h-11 cursor-pointer"
            onClick={dismissReplaced}
            data-testid="studio-replaced-dismiss"
          >
            {t('replaced.keep')}
          </button>
        </div>
      ) : null}

      <p
        role={message?.tone === 'error' ? 'alert' : 'status'}
        data-testid="studio-message"
        className={cx(
          'pointer-events-none absolute top-full right-3 left-3 z-40 mx-auto mt-2 max-w-md rounded-2xl border px-4 py-3 text-sm shadow-xl transition-opacity duration-200',
          message ? 'opacity-100' : 'opacity-0',
          message?.tone === 'error'
            ? 'border-[#ff9d8a]/60 bg-[#3a1814] text-[#ffcabf]'
            : 'border-line bg-ink-3 text-paper',
        )}
      >
        {message?.text}
      </p>
    </header>
  );
}
