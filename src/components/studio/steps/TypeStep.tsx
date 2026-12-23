'use client';

import { useTranslations } from 'next-intl';
import type { CSSProperties } from 'react';

import { resolveAppearance } from '@/collections/_contract/appearance';
import { familiesFor, getFontPair, type FontPair } from '@/collections/_contract/fontPairs';
import { useStudio } from '@/components/studio/StudioProvider';
import { Notice, cx } from '@/components/studio/ui';

import { Badge, StepBody } from './shared-b/layout';
import { RadioCards } from './shared-b/RadioCards';
import { sampleFontClassName, sampleFontFamily } from './shared-b/sample-fonts';

/** Cómo se escribe el nombre en la muestra de cada par, para que se parezca a la pieza. */
const NAME_STYLES: Record<string, CSSProperties> = {
  editorial: { fontWeight: 500, letterSpacing: '-0.02em' },
  romantica: { fontStyle: 'italic', fontWeight: 500, fontSize: '2.15rem' },
  moderna: { letterSpacing: '-0.01em', fontSize: '2.1rem' },
  romana: { textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '1.45rem' },
  caligrafica: { fontSize: '2.3rem', lineHeight: 1.15 },
  grotesca: { fontWeight: 600, letterSpacing: '-0.03em', fontSize: '1.4rem' },
  fiesta: { letterSpacing: '-0.01em' },
};

interface PairSampleProps {
  pair: FontPair;
  names: string;
  line: string;
  character: string;
  families: string;
  selected: boolean;
  inUseLabel: string;
}

/** Muestra de un par: el nombre real en la letra de títulos y una línea en la de texto. */
function PairSample({
  pair,
  names,
  line,
  character,
  families,
  selected,
  inUseLabel,
}: PairSampleProps) {
  // En el par caligráfico, la letra manuscrita es solo para los nombres.
  const nameFamily = pair.script
    ? sampleFontFamily(pair.script, 'serif')
    : sampleFontFamily(pair.display, 'serif');
  return (
    <span className="flex flex-col gap-3">
      <span className="flex items-start justify-between gap-3">
        <span className="text-paper-2 text-sm leading-snug">{character}</span>
        {selected ? <Badge tone="gold">{inUseLabel}</Badge> : null}
      </span>
      <span
        className="text-paper block text-[1.9rem] leading-[1.05] text-balance [overflow-wrap:anywhere]"
        style={{ fontFamily: nameFamily, ...NAME_STYLES[pair.id] }}
        data-sample="display"
      >
        {names}
      </span>
      <span
        className="text-paper-2 block text-[0.95rem] leading-snug"
        style={{ fontFamily: sampleFontFamily(pair.text, 'sans-serif') }}
        data-sample="text"
      >
        {line}
      </span>
      <span className="text-muted text-xs leading-snug">{families}</span>
    </span>
  );
}

/**
 * Paso "Tipografía": los pares que ofrece la colección, cada uno pintado con el
 * nombre real de quienes celebran. Si la colección trae un solo par, lo dice.
 */
export default function TypeStep() {
  const t = useTranslations('StudioPanel');
  const { manifest, data, uiLocale, setAppearance } = useStudio();

  const pairs = manifest.fontPairs.flatMap((id) => {
    const pair = getFontPair(id);
    return pair ? [pair] : [];
  });
  const { fontPairId } = resolveAppearance(manifest, data.appearance);

  const [first, second] = data.protagonists;
  const names =
    first && second
      ? t('common.namesJoin', { first: first.name, second: second.name })
      : (first?.name ?? '');
  const line = t('type.sampleLine');

  const familiesLine = (pair: FontPair) =>
    [
      pair.script ? t('type.script', { family: pair.script }) : null,
      t('type.display', { family: pair.display }),
      t('type.text', { family: pair.text }),
    ]
      .filter(Boolean)
      .join(' · ');

  const sample = (pair: FontPair, selected: boolean) => (
    <PairSample
      pair={pair}
      names={names}
      line={line}
      character={pair.character[uiLocale]}
      families={familiesLine(pair)}
      selected={selected}
      inUseLabel={t('common.inUse')}
    />
  );

  const single = pairs.length === 1 ? pairs[0] : undefined;

  return (
    <StepBody testId="studio-step-type">
      <div
        className={cx('flex flex-col gap-4', sampleFontClassName(familiesFor(manifest.fontPairs)))}
      >
        {single ? (
          <>
            <Notice testId="type-single">{t('type.single')}</Notice>
            <div
              className="border-line bg-ink-2 rounded-2xl border p-4"
              data-testid={`font-pair-${single.id}`}
              data-selected="true"
            >
              {sample(single, true)}
            </div>
          </>
        ) : (
          <RadioCards
            label={t('type.groupLabel', { collection: manifest.name[uiLocale] })}
            value={fontPairId}
            onChange={(id) => setAppearance({ fontPair: id })}
            testId="font-pairs"
            className="flex flex-col gap-3"
            options={pairs.map((pair) => ({
              value: pair.id,
              testId: `font-pair-${pair.id}`,
              render: (selected: boolean) => sample(pair, selected),
            }))}
          />
        )}
      </div>
    </StepBody>
  );
}
