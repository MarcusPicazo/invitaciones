'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { useStudio } from '@/components/studio/StudioProvider';
import { hintClass, Notice, Section, Segmented, TextInput, Toggle } from '@/components/studio/ui';
import { localeNames, locales, type Locale } from '@/i18n/locales';
import {
  collectLocalizedTexts,
  LOCALIZED_GROUPS,
  setIn,
  translationProgress,
  withText,
  type LocalizedEntry,
} from '@/lib/studio/localized';

import { StepBody } from './shared-b/layout';

/** Un texto largo se traduce mejor en un cuadro de varias líneas. */
const isLong = (text: string) => text.length > 60 || text.includes('\n');

/**
 * Paso 8: idioma principal, segundo idioma y la traducción de cada texto que el
 * anfitrión escribió. La lista sale de recorrer los datos del evento: aparece
 * todo lo que tiene texto en el idioma principal, con el original al lado.
 */
export default function LanguagesStep() {
  const t = useTranslations('Studio.languages');
  const { data, update, setPreview } = useStudio();
  const [missingOnly, setMissingOnly] = useState(false);

  const primary = data.primaryLocale;
  const second = data.locales.find((locale) => locale !== primary);
  // El idioma que se ofrece como segundo: el que no es el principal.
  const other = second ?? locales.find((locale) => locale !== primary);

  const entries = useMemo(
    () => collectLocalizedTexts(data).filter((entry) => entry.value[primary]?.trim()),
    [data, primary],
  );
  const progress = second ? translationProgress(entries, primary, second) : null;

  const setPrimary = (next: Locale) => {
    if (next === primary) return;
    update((current) => ({
      ...current,
      primaryLocale: next,
      // El principal va primero; el anterior se queda como segundo si ya había dos.
      locales: current.locales.length > 1 ? [next, primary] : [next],
      // El título no puede faltar en el idioma principal: se parte del que había.
      title: current.title[next]?.trim()
        ? current.title
        : { ...current.title, [next]: current.title[primary] ?? '' },
    }));
    setPreview({ locale: next });
  };

  const setSecond = (enabled: boolean) => {
    if (!other) return;
    update((current) => ({
      ...current,
      locales: enabled ? [current.primaryLocale, other] : [current.primaryLocale],
    }));
    // Al activarlo, la vista previa cambia a ese idioma para ver lo que se traduce.
    setPreview({ locale: enabled ? other : primary });
  };

  const translate = (entry: LocalizedEntry, text: string): boolean => {
    if (!second) return false;
    return update((current) =>
      setIn(current, entry.path, withText(entry.value, second, text) ?? {}),
    );
  };

  const groups = LOCALIZED_GROUPS.map((group) => ({
    group,
    items: entries.filter((entry) => entry.group === group),
  })).filter(({ items }) => items.length > 0);

  return (
    <StepBody testId="step-languages">
      <Segmented
        label={t('primary')}
        hint={t('primaryHint')}
        value={primary}
        options={locales.map((locale) => ({ value: locale, label: localeNames[locale] }))}
        onChange={setPrimary}
        testId="studio-languages-primary"
      />

      {other ? (
        <Toggle
          label={t('second', { language: localeNames[other] })}
          hint={t('secondHint')}
          checked={Boolean(second)}
          onChange={setSecond}
          testId="studio-languages-second"
        />
      ) : null}

      {!second ? (
        <Notice>{t('off')}</Notice>
      ) : entries.length === 0 ? (
        <Notice>{t('empty')}</Notice>
      ) : (
        <section className="flex flex-col gap-4" data-testid="studio-translations">
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-paper text-xl leading-tight">
                {t('translations', { language: localeNames[second] })}
              </h3>
              {progress ? (
                <span
                  className="label-caps text-muted shrink-0"
                  data-testid="studio-translations-progress"
                >
                  {t('progress', progress)}
                </span>
              ) : null}
            </div>
            <p className={hintClass}>{t('translationsLede', { language: localeNames[second] })}</p>
          </div>

          {progress && progress.done === progress.total ? (
            <Notice tone="success">{t('allDone')}</Notice>
          ) : (
            <Toggle label={t('missingOnly')} checked={missingOnly} onChange={setMissingOnly} />
          )}

          <div className="border-line flex flex-col border-b">
            {groups.map(({ group, items }, groupIndex) => {
              const groupProgress = translationProgress(items, primary, second);
              const shown = missingOnly
                ? items.filter((entry) => !entry.value[second]?.trim())
                : items;
              if (shown.length === 0) return null;
              return (
                <Section
                  key={group}
                  title={t(`groups.${group}`)}
                  badge={t('progress', groupProgress)}
                  defaultOpen={groupIndex === 0}
                  testId={`studio-translations-${group}`}
                >
                  {shown.map((entry) => {
                    const original = entry.value[primary] ?? '';
                    const field = t(`fields.${entry.field}`);
                    const label =
                      entry.index === undefined
                        ? field
                        : t('item', { group: field, number: entry.index + 1 });
                    return (
                      <div
                        key={entry.key}
                        className="border-line bg-ink flex flex-col gap-3 rounded-2xl border p-4"
                      >
                        <div className="flex flex-col gap-1">
                          <p className="label-caps text-muted">
                            {label} · {t('original', { language: localeNames[primary] })}
                          </p>
                          <p
                            lang={primary}
                            className="text-paper-2 text-sm leading-snug whitespace-pre-line"
                          >
                            {original}
                          </p>
                        </div>
                        <TextInput
                          label={`${label} · ${t('translation', { language: localeNames[second] })}`}
                          value={entry.value[second] ?? ''}
                          lang={second}
                          multiline={isLong(original)}
                          rows={Math.min(8, Math.max(2, Math.ceil(original.length / 40)))}
                          onChange={(text) => translate(entry, text)}
                          testId={`studio-translation-${entry.key}`}
                        />
                      </div>
                    );
                  })}
                </Section>
              );
            })}
          </div>
        </section>
      )}
    </StepBody>
  );
}
