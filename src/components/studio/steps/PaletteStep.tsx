'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { collectionPalettes, resolveAppearance } from '@/collections/_contract/appearance';
import {
  checkCustomAccent,
  getLibraryPalette,
  isHex,
  paletteSwatches,
  type Hex,
} from '@/collections/_contract/palettes';
import { useStudio } from '@/components/studio/StudioProvider';
import { Button, Notice, TextInput, cx } from '@/components/studio/ui';
import { paletteAccent } from '@/lib/studio/recommend';

import { Block, StepBody } from './shared-b/layout';
import { PaletteSwatch } from './shared-b/PaletteSwatch';
import { RadioCards } from './shared-b/RadioCards';

/** `c9a96e`, `#C9A96E` → `#C9A96E`. `null` si no es un color completo. */
function normalizeHex(text: string): Hex | null {
  const value = text.trim();
  const withHash = value.startsWith('#') ? value : `#${value}`;
  return isHex(withHash) ? (withHash.toUpperCase() as Hex) : null;
}

/**
 * Paso "Paleta": las paletas de la colección como círculos de color y "Mi
 * color" (si la colección lo admite), con revisión de contraste en vivo. Cada
 * cambio va directo al borrador: la vista previa se re-tiñe al instante.
 */
export default function PaletteStep() {
  const t = useTranslations('StudioPanel');
  const { manifest, data, uiLocale, setAppearance } = useStudio();
  const pickerId = useId();

  const options = collectionPalettes(manifest);
  const resolved = resolveAppearance(manifest, data.appearance);
  const custom = resolved.customAccent;

  // "Mi color" se apoya en una paleta de la biblioteca: de ella salen fondo y texto.
  const basePalette =
    getLibraryPalette(resolved.paletteId) ?? getLibraryPalette(manifest.libraryPalettes[0]);
  const check =
    custom && basePalette ? checkCustomAccent(custom, basePalette, manifest.tone) : undefined;

  const choosePalette = (id: string) => {
    // Una paleta propia de la colección trae sus colores completos: "Mi color" se quita.
    const keepCustom = Boolean(custom) && Boolean(getLibraryPalette(id));
    setAppearance(keepCustom ? { palette: id } : { palette: id, customAccent: undefined });
  };

  const applyCustom = (accent: Hex) => {
    if (!basePalette) return false;
    return setAppearance({ palette: basePalette.id, customAccent: accent });
  };

  const removeCustom = () => setAppearance({ customAccent: undefined });

  const activeOption = options.find((option) => option.id === resolved.paletteId);
  // Punto de partida del selector cuando todavía no hay "Mi color".
  const startColor = normalizeHex((activeOption && paletteAccent(activeOption)) ?? '') ?? '#C9A96E';

  return (
    <StepBody testId="studio-step-palette">
      <RadioCards
        label={t('palette.groupLabel', { collection: manifest.name[uiLocale] })}
        value={resolved.paletteId}
        onChange={choosePalette}
        testId="palette-options"
        className="grid grid-cols-3 gap-x-2 gap-y-4"
        optionClassName={() =>
          'group flex flex-col items-center gap-2.5 rounded-2xl px-1 pt-2 pb-1 text-center'
        }
        options={options.map((option) => {
          const active = option.id === resolved.paletteId;
          const name = option.name[uiLocale];
          return {
            value: option.id,
            ariaLabel: name,
            testId: `palette-option-${option.id}`,
            render: (selected: boolean) => (
              <>
                <PaletteSwatch
                  // La elegida muestra lo que de verdad se pinta (con "Mi color" si lo hay).
                  colors={
                    active && resolved.palette ? paletteSwatches(resolved.palette) : option.swatches
                  }
                  selected={selected}
                />
                <span
                  className={cx(
                    'text-[0.82rem] leading-tight text-balance transition-colors',
                    selected ? 'text-paper font-medium' : 'text-paper-2 group-hover:text-paper',
                  )}
                >
                  {name}
                </span>
              </>
            ),
          };
        })}
      />

      {manifest.customAccent && basePalette ? (
        <Block
          title={t('palette.custom.title')}
          lede={t('palette.custom.lede')}
          testId="palette-custom"
        >
          <div className="flex items-start gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={pickerId} className="sr-only">
                {t('palette.custom.picker')}
              </label>
              {/* El hueco de arriba alinea el selector con el campo, que lleva etiqueta. */}
              <span aria-hidden="true" className="h-5" />
              <input
                id={pickerId}
                type="color"
                value={custom ? custom.toLowerCase() : startColor.toLowerCase()}
                onChange={(event) => {
                  const accent = normalizeHex(event.target.value);
                  if (accent) applyCustom(accent);
                }}
                data-testid="palette-custom-color"
                className="border-line bg-ink-2 hover:border-paper/40 size-11 shrink-0 cursor-pointer rounded-xl border p-1 [&::-moz-color-swatch]:rounded-lg [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
              />
            </div>
            <TextInput
              label={t('palette.custom.hex')}
              value={custom ? custom.toUpperCase() : ''}
              onChange={(text) => {
                if (text.trim() === '') return removeCustom();
                const accent = normalizeHex(text);
                return accent ? applyCustom(accent) : false;
              }}
              hint={t('palette.custom.hexHint')}
              invalidMessage={t('palette.custom.invalid')}
              placeholder={startColor}
              maxLength={7}
              autoComplete="off"
              testId="palette-custom-hex"
              className="flex-1"
            />
          </div>

          {custom && check ? (
            check.ok ? (
              <Notice tone="success" live testId="palette-custom-ok">
                <p>{t('palette.custom.ok')}</p>
                <p>{t('palette.custom.basedOn', { palette: basePalette.name[uiLocale] })}</p>
              </Notice>
            ) : (
              <Notice
                tone="warning"
                live
                title={t('palette.custom.lowContrast')}
                testId="palette-custom-warning"
              >
                {check.suggestion ? (
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="border-line size-7 shrink-0 rounded-full border"
                        style={{ background: check.suggestion }}
                      />
                      <span>{t('palette.custom.nearest', { color: check.suggestion })}</span>
                    </span>
                    <Button
                      variant="primary"
                      compact
                      onClick={() => check.suggestion && applyCustom(check.suggestion)}
                      data-testid="palette-custom-nearest"
                    >
                      {t('palette.custom.useNearest')}
                    </Button>
                  </div>
                ) : null}
              </Notice>
            )
          ) : null}

          {custom ? (
            <Button
              variant="ghost"
              onClick={removeCustom}
              data-testid="palette-custom-remove"
              className="self-start"
            >
              {t('palette.custom.remove')}
            </Button>
          ) : null}
        </Block>
      ) : null}
    </StepBody>
  );
}
