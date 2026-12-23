'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import type { PieceId } from '@/collections/_contract/schema';
import { localeNames } from '@/i18n/locales';
import { previewFrame } from '@/lib/studio/frame';
import {
  parsePreviewEvent,
  PREVIEW_COLLECTION_PARAM,
  PREVIEW_PATH,
  type PreviewStateMessage,
} from '@/lib/studio/preview-channel';
import type { PreviewDevice, PreviewPiece } from '@/lib/studio/types';

import { useElementSize } from '../hooks';
import { DesktopIcon, GuestIcon, PhoneIcon, ReplayIcon } from '../icons';
import { useStudio } from '../StudioProvider';
import { buttonVariants, cx, Segmented, TextInput } from '../ui';

/** Piezas que la vista previa sabe mostrar, en el orden de los botones. */
const PIECE_ORDER: readonly PreviewPiece[] = ['invitation', 'site', 'album'];
const DEVICES: readonly PreviewDevice[] = ['mobile', 'desktop'];

interface PreviewPaneProps {
  /** `true` en pantallas anchas: la pieza va dentro de un marco de teléfono. */
  wide: boolean;
  /** En el celular: altura que la hoja de controles tapa ahora respecto de "asomada". */
  hiddenHeight: number;
}

/**
 * Vista previa en vivo: la pieza real dentro de un `<iframe>` del mismo origen.
 * Cada cambio del borrador se manda con `postMessage` y la pieza se vuelve a
 * pintar al instante, sin recargar.
 */
export function PreviewPane({ wide, hiddenHeight }: PreviewPaneProps) {
  const t = useTranslations('Studio.preview');
  const tPieces = useTranslations('Pieces');
  const { ready, draft, data, manifest, preview, setPreview, replayIntro, setGuest } = useStudio();

  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const size = useElementSize(stage);
  const guestPanelId = useId();
  const [guestOpen, setGuestOpen] = useState(false);

  // La dirección del marco no cambia nunca: cambiarla recargaría la pieza.
  const [src] = useState(
    () => `${PREVIEW_PATH}?${PREVIEW_COLLECTION_PARAM}=${encodeURIComponent(draft.collection)}`,
  );

  // ── Mensajes con el marco ────────────────────────────────────────────────
  const latest = useRef<PreviewStateMessage | null>(null);
  const send = useCallback(() => {
    const target = frame.current?.contentWindow;
    if (target && latest.current) target.postMessage(latest.current, window.location.origin);
  }, []);

  useEffect(() => {
    if (!ready) return;
    latest.current = { type: 'studio:state', draft, preview };
    send();
  }, [ready, draft, preview, send]);

  useEffect(() => {
    const onMessage = (event: MessageEvent<unknown>) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frame.current?.contentWindow) return;
      const message = parsePreviewEvent(event.data);
      if (!message) return;
      if (message.type === 'studio:ready') send();
      else if (message.type === 'studio:locale') setPreview({ locale: message.locale });
      else setPreview({ piece: message.piece });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [send, setPreview]);

  // El panel del invitado se cierra con Escape o al tocar fuera.
  const guestArea = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!guestOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setGuestOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!guestArea.current?.contains(event.target as Node)) setGuestOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    // Un toque dentro de la pieza no llega a esta ventana, pero el marco es del mismo
    // origen: se escucha ahí. Que la ventana pierda el foco no cierra nada.
    const inside = frame.current?.contentWindow ?? null;
    const onInsidePointer = () => setGuestOpen(false);
    try {
      inside?.addEventListener('pointerdown', onInsidePointer);
    } catch {
      // Sin acceso al marco: queda Escape y tocar fuera.
    }
    // Algunas piezas ponen el foco en su apertura al pintarse con el invitado nuevo:
    // sin esto, quien escribe el nombre perdería el cursor a media palabra.
    let lastField: HTMLElement | null = null;
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement) lastField = event.target;
    };
    const area = guestArea.current;
    area?.addEventListener('focusin', onFocusIn);
    if (document.activeElement instanceof HTMLElement && area?.contains(document.activeElement)) {
      lastField = document.activeElement;
    }
    let pointerInside = false;
    const markPointer = () => {
      pointerInside = true;
    };
    try {
      inside?.addEventListener('pointerdown', markPointer, true);
    } catch {
      // Igual que arriba.
    }
    const onBlur = () => {
      window.setTimeout(() => {
        if (pointerInside || document.activeElement !== frame.current) return;
        lastField?.focus({ preventScroll: true });
      }, 0);
    };
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('blur', onBlur);
      area?.removeEventListener('focusin', onFocusIn);
      try {
        inside?.removeEventListener('pointerdown', onInsidePointer);
        inside?.removeEventListener('pointerdown', markPointer, true);
      } catch {
        // El marco ya no existe.
      }
    };
  }, [guestOpen]);

  const pieces = PIECE_ORDER.filter((piece) => manifest.pieces.includes(piece as PieceId));
  const layout = size
    ? previewFrame({ available: size, device: preview.device, wide, hiddenHeight })
    : null;
  const collectionName = manifest.name[draft.data.primaryLocale];

  return (
    <section
      aria-label={t('label')}
      className="bg-ink flex h-full min-h-0 min-w-0 flex-col"
      data-testid="studio-preview"
      data-piece={preview.piece}
      data-device={preview.device}
      data-locale={preview.locale}
    >
      <div ref={guestArea} className="border-line relative z-10 shrink-0 border-b">
        <div className="flex [scrollbar-width:none] items-center gap-2 overflow-x-auto px-3 py-2 lg:flex-wrap lg:px-5 [&::-webkit-scrollbar]:hidden">
          {pieces.length > 1 ? (
            <Segmented
              label={t('piece')}
              hideLabel
              value={preview.piece}
              options={pieces.map((piece) => ({ value: piece, label: tPieces(piece) }))}
              onChange={(piece) => setPreview({ piece })}
              testId="studio-preview-piece"
              className="shrink-0"
            />
          ) : null}
          <Segmented
            label={t('device')}
            hideLabel
            value={preview.device}
            options={DEVICES.map((device) => ({
              value: device,
              label: device === 'mobile' ? <PhoneIcon /> : <DesktopIcon />,
              ariaLabel: t(`devices.${device}`),
            }))}
            onChange={(device) => setPreview({ device })}
            testId="studio-preview-device"
            className="shrink-0"
          />
          {data.locales.length > 1 ? (
            <Segmented
              label={t('locale')}
              hideLabel
              value={preview.locale}
              options={data.locales.map((locale) => ({
                value: locale,
                label: locale.toUpperCase(),
                ariaLabel: localeNames[locale],
              }))}
              onChange={(locale) => setPreview({ locale })}
              testId="studio-preview-locale"
              className="shrink-0"
            />
          ) : null}
          <button
            type="button"
            aria-expanded={guestOpen}
            aria-controls={guestPanelId}
            onClick={() => setGuestOpen((open) => !open)}
            data-testid="studio-guest-toggle"
            className={cx(buttonVariants.secondary, 'max-w-56 shrink-0 px-3.5')}
          >
            <GuestIcon />
            <span className="sr-only">{t('guest.label')}: </span>
            <span className="truncate" data-testid="studio-guest-summary">
              {draft.guest.name || t('guest.unnamed')}
            </span>
            <span className="text-muted tabular-nums" aria-hidden="true">
              ·{draft.guest.passes}
            </span>
          </button>
          <button
            type="button"
            onClick={replayIntro}
            data-testid="studio-preview-replay"
            title={t('replay')}
            className={cx(buttonVariants.ghost, 'shrink-0 px-3.5')}
          >
            <ReplayIcon />
            {/* En pantallas medianas no cabe el texto: queda el ícono, con su nombre para lectores. */}
            <span className="whitespace-nowrap lg:sr-only 2xl:not-sr-only">{t('replay')}</span>
          </button>
        </div>

        <div
          id={guestPanelId}
          hidden={!guestOpen}
          data-testid="studio-guest-panel"
          className="border-line bg-ink-2 absolute top-full right-3 left-3 mt-2 grid max-w-md gap-4 rounded-2xl border p-4 shadow-2xl lg:left-5"
        >
          <p className="text-muted text-sm">{t('guest.hint')}</p>
          <div className="grid grid-cols-[1fr_6.5rem] gap-3">
            <TextInput
              label={t('guest.name')}
              value={draft.guest.name}
              onChange={(name) => setGuest({ name })}
              maxLength={120}
              testId="studio-guest-name"
            />
            <TextInput
              label={t('guest.passes')}
              type="number"
              inputMode="numeric"
              min={1}
              max={20}
              value={String(draft.guest.passes)}
              onChange={(text) => {
                const passes = Number.parseInt(text, 10);
                if (!Number.isInteger(passes) || passes < 1 || passes > 20) return false;
                setGuest({ passes });
                return true;
              }}
              invalidMessage={t('guest.passesInvalid')}
              testId="studio-guest-passes"
            />
          </div>
        </div>
      </div>

      <div
        ref={stage}
        className="relative min-h-0 flex-1 overflow-hidden"
        data-testid="studio-preview-stage"
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={cx(
              'relative shrink-0 overflow-hidden',
              layout?.kind === 'phone' &&
                'border-ink-3 rounded-[2.9rem] shadow-[0_40px_90px_-30px_rgb(0_0_0/0.95)]',
              layout?.kind === 'screen' && 'border-line rounded-xl shadow-2xl',
              !layout && 'size-full',
            )}
            style={
              layout
                ? {
                    width: Math.round(layout.width * layout.scale) + layout.bezel * 2,
                    height: Math.round(layout.height * layout.scale) + layout.bezel * 2,
                    borderWidth: layout.bezel,
                    borderStyle: layout.bezel ? 'solid' : undefined,
                  }
                : undefined
            }
          >
            <iframe
              ref={frame}
              src={src}
              title={t('frameTitle', {
                piece: tPieces(preview.piece),
                collection: collectionName,
              })}
              data-testid="studio-preview-frame"
              onLoad={send}
              className={cx('bg-ink absolute top-0 left-0 border-0', !layout && 'size-full')}
              style={
                layout
                  ? {
                      width: layout.width,
                      height: layout.height,
                      transform: `scale(${layout.scale})`,
                      transformOrigin: '0 0',
                    }
                  : undefined
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
